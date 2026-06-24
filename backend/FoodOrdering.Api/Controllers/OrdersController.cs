using FoodOrdering.Api.Data;
using FoodOrdering.Api.Dtos;
using FoodOrdering.Api.Hubs;
using FoodOrdering.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace FoodOrdering.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class OrdersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IHubContext<OrderHub> _hubContext;

        public OrdersController(ApplicationDbContext context, IHubContext<OrderHub> hubContext)
        {
            _context = context;
            _hubContext = hubContext;
        }

        // POST: api/Orders
        [HttpPost]
        public async Task<IActionResult> PlaceOrder([FromBody] CreateOrderDto model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            if (model.Items == null || !model.Items.Any())
                return BadRequest(new { message = "Order must contain at least one item." });

            var order = new Order
            {
                UserId = userId,
                OrderDate = DateTime.UtcNow,
                PaymentMethod = model.PaymentMethod,
                Address = model.Address,
                PhoneNumber = model.PhoneNumber,
                OrderStatus = "Pending",
                StripePaymentIntentId = model.StripePaymentIntentId ?? string.Empty
            };

            // Process payment status based on method
            if (model.PaymentMethod == "Stripe")
            {
                order.PaymentStatus = string.IsNullOrEmpty(model.StripePaymentIntentId) ? "Pending" : "Paid";
            }
            else
            {
                order.PaymentStatus = "Pending"; // COD is paid upon delivery
            }

            decimal totalAmount = 0;
            var orderItems = new List<OrderItem>();

            foreach (var itemDto in model.Items)
            {
                var product = await _context.Products.FindAsync(itemDto.ProductId);
                if (product == null)
                    return BadRequest(new { message = $"Product with ID {itemDto.ProductId} not found." });

                if (!product.IsAvailable)
                    return BadRequest(new { message = $"Product '{product.NameEn}' is currently out of stock." });

                var orderItem = new OrderItem
                {
                    ProductId = product.Id,
                    Quantity = itemDto.Quantity,
                    UnitPrice = product.Price
                };

                orderItems.Add(orderItem);
                totalAmount += product.Price * itemDto.Quantity;
            }

            order.TotalAmount = totalAmount;
            order.Items = orderItems;

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            // Broadcast new order to admins
            var response = await MapToOrderResponseDto(order.Id);
            await _hubContext.Clients.Group("admins").SendAsync("OrderCreated", response);
            await _hubContext.Clients.Group($"order_{order.Id}").SendAsync("OrderUpdated", response);

            return CreatedAtAction(nameof(GetOrder), new { id = order.Id }, response);
        }

        // GET: api/Orders/my-orders
        [HttpGet("my-orders")]
        public async Task<IActionResult> GetMyOrders()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            var orders = await _context.Orders
                .Include(o => o.Items)
                .ThenInclude(oi => oi.Product)
                .Where(o => o.UserId == userId)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();

            var responseList = orders.Select(o => new OrderResponseDto
            {
                Id = o.Id,
                UserId = o.UserId,
                OrderDate = o.OrderDate,
                TotalAmount = o.TotalAmount,
                PaymentMethod = o.PaymentMethod,
                PaymentStatus = o.PaymentStatus,
                OrderStatus = o.OrderStatus,
                Address = o.Address,
                PhoneNumber = o.PhoneNumber,
                Items = o.Items.Select(oi => new OrderItemResponseDto
                {
                    Id = oi.Id,
                    ProductId = oi.ProductId,
                    ProductNameEn = oi.Product?.NameEn ?? string.Empty,
                    ProductNameAr = oi.Product?.NameAr ?? string.Empty,
                    ProductImageUrl = oi.Product?.ImageUrl ?? string.Empty,
                    Quantity = oi.Quantity,
                    UnitPrice = oi.UnitPrice
                }).ToList()
            }).ToList();

            return Ok(responseList);
        }

        // GET: api/Orders/admin-orders (Admin only)
        [HttpGet("admin-orders")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAdminOrders()
        {
            var orders = await _context.Orders
                .Include(o => o.User)
                .Include(o => o.Items)
                .ThenInclude(oi => oi.Product)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();

            var responseList = orders.Select(o => new OrderResponseDto
            {
                Id = o.Id,
                UserId = o.UserId,
                UserEmail = o.User?.Email ?? string.Empty,
                UserFullName = o.User?.FullName ?? string.Empty,
                OrderDate = o.OrderDate,
                TotalAmount = o.TotalAmount,
                PaymentMethod = o.PaymentMethod,
                PaymentStatus = o.PaymentStatus,
                OrderStatus = o.OrderStatus,
                Address = o.Address,
                PhoneNumber = o.PhoneNumber,
                Items = o.Items.Select(oi => new OrderItemResponseDto
                {
                    Id = oi.Id,
                    ProductId = oi.ProductId,
                    ProductNameEn = oi.Product?.NameEn ?? string.Empty,
                    ProductNameAr = oi.Product?.NameAr ?? string.Empty,
                    ProductImageUrl = oi.Product?.ImageUrl ?? string.Empty,
                    Quantity = oi.Quantity,
                    UnitPrice = oi.UnitPrice
                }).ToList()
            }).ToList();

            return Ok(responseList);
        }

        // GET: api/Orders/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrder(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userRole = User.FindFirstValue(ClaimTypes.Role);
            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            var order = await _context.Orders
                .Include(o => o.User)
                .Include(o => o.Items)
                .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
                return NotFound(new { message = "Order not found." });

            // Check if user has permission (is owner or is admin)
            if (order.UserId != userId && userRole != "Admin")
                return Forbid();

            var response = new OrderResponseDto
            {
                Id = order.Id,
                UserId = order.UserId,
                UserEmail = order.User?.Email ?? string.Empty,
                UserFullName = order.User?.FullName ?? string.Empty,
                OrderDate = order.OrderDate,
                TotalAmount = order.TotalAmount,
                PaymentMethod = order.PaymentMethod,
                PaymentStatus = order.PaymentStatus,
                OrderStatus = order.OrderStatus,
                Address = order.Address,
                PhoneNumber = order.PhoneNumber,
                Items = order.Items.Select(oi => new OrderItemResponseDto
                {
                    Id = oi.Id,
                    ProductId = oi.ProductId,
                    ProductNameEn = oi.Product?.NameEn ?? string.Empty,
                    ProductNameAr = oi.Product?.NameAr ?? string.Empty,
                    ProductImageUrl = oi.Product?.ImageUrl ?? string.Empty,
                    Quantity = oi.Quantity,
                    UnitPrice = oi.UnitPrice
                }).ToList()
            };

            return Ok(response);
        }

        // PUT: api/Orders/5/status (Admin only)
        [HttpPut("{id}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateOrderStatus(int id, [FromBody] UpdateOrderStatusDto model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var order = await _context.Orders.FindAsync(id);
            if (order == null)
                return NotFound(new { message = "Order not found." });

            // Validate order status
            var allowedStatuses = new[] { "Pending", "Preparing", "OutForDelivery", "Delivered", "Cancelled" };
            if (!allowedStatuses.Contains(model.OrderStatus))
            {
                return BadRequest(new { message = "Invalid OrderStatus. Allowed values: Pending, Preparing, OutForDelivery, Delivered, Cancelled" });
            }

            order.OrderStatus = model.OrderStatus;

            if (!string.IsNullOrEmpty(model.PaymentStatus))
            {
                var allowedPaymentStatuses = new[] { "Pending", "Paid", "Failed" };
                if (allowedPaymentStatuses.Contains(model.PaymentStatus))
                {
                    order.PaymentStatus = model.PaymentStatus;
                }
            }

            await _context.SaveChangesAsync();

            var response = await MapToOrderResponseDto(order.Id);
            
            // Broadcast status update to customer and admins
            await _hubContext.Clients.Group($"order_{order.Id}").SendAsync("OrderUpdated", response);
            await _hubContext.Clients.Group("admins").SendAsync("OrderUpdated", response);

            return Ok(response);
        }

        private async Task<OrderResponseDto> MapToOrderResponseDto(int orderId)
        {
            var o = await _context.Orders
                .Include(o => o.User)
                .Include(o => o.Items)
                .ThenInclude(oi => oi.Product)
                .FirstAsync(order => order.Id == orderId);

            return new OrderResponseDto
            {
                Id = o.Id,
                UserId = o.UserId,
                UserEmail = o.User?.Email ?? string.Empty,
                UserFullName = o.User?.FullName ?? string.Empty,
                OrderDate = o.OrderDate,
                TotalAmount = o.TotalAmount,
                PaymentMethod = o.PaymentMethod,
                PaymentStatus = o.PaymentStatus,
                OrderStatus = o.OrderStatus,
                Address = o.Address,
                PhoneNumber = o.PhoneNumber,
                Items = o.Items.Select(oi => new OrderItemResponseDto
                {
                    Id = oi.Id,
                    ProductId = oi.ProductId,
                    ProductNameEn = oi.Product?.NameEn ?? string.Empty,
                    ProductNameAr = oi.Product?.NameAr ?? string.Empty,
                    ProductImageUrl = oi.Product?.ImageUrl ?? string.Empty,
                    Quantity = oi.Quantity,
                    UnitPrice = oi.UnitPrice
                }).ToList()
            };
        }
    }
}
