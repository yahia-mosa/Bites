using FoodOrdering.Api.Data;
using FoodOrdering.Api.Dtos;
using FoodOrdering.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Threading.Tasks;

namespace FoodOrdering.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ProductsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // Helper: map Product entity → ProductResponseDto (no circular refs)
        private static ProductResponseDto ToDto(Product p) => new ProductResponseDto
        {
            Id = p.Id,
            NameEn = p.NameEn,
            NameAr = p.NameAr,
            DescriptionEn = p.DescriptionEn,
            DescriptionAr = p.DescriptionAr,
            Price = p.Price,
            ImageUrl = p.ImageUrl,
            IsAvailable = p.IsAvailable,
            CategoryId = p.CategoryId,
            Category = p.Category == null ? null : new CategoryDto
            {
                Id = p.Category.Id,
                NameEn = p.Category.NameEn,
                NameAr = p.Category.NameAr,
                ImageUrl = p.Category.ImageUrl
            }
        };

        // GET: api/Products
        [HttpGet]
        public async Task<IActionResult> GetProducts([FromQuery] int? categoryId)
        {
            var query = _context.Products.Include(p => p.Category).AsQueryable();

            if (categoryId.HasValue)
                query = query.Where(p => p.CategoryId == categoryId.Value);

            var products = await query.ToListAsync();
            return Ok(products.Select(ToDto));
        }

        // GET: api/Products/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetProduct(int id)
        {
            var product = await _context.Products
                .Include(p => p.Category)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
                return NotFound(new { message = "Product not found." });

            return Ok(ToDto(product));
        }

        // POST: api/Products
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateProduct([FromBody] ProductCreateDto model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var categoryExists = await _context.Categories.AnyAsync(c => c.Id == model.CategoryId);
            if (!categoryExists)
                return BadRequest(new { message = "Invalid CategoryId." });

            var product = new Product
            {
                NameEn = model.NameEn,
                NameAr = model.NameAr,
                DescriptionEn = model.DescriptionEn,
                DescriptionAr = model.DescriptionAr,
                Price = model.Price,
                ImageUrl = string.IsNullOrWhiteSpace(model.ImageUrl)
                    ? "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80"
                    : model.ImageUrl,
                IsAvailable = model.IsAvailable,
                CategoryId = model.CategoryId
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            // Re-load with category for the response DTO
            await _context.Entry(product).Reference(p => p.Category).LoadAsync();

            return CreatedAtAction(nameof(GetProduct), new { id = product.Id }, ToDto(product));
        }

        // PUT: api/Products/5
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateProduct(int id, [FromBody] ProductCreateDto model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var product = await _context.Products.Include(p => p.Category).FirstOrDefaultAsync(p => p.Id == id);
            if (product == null)
                return NotFound(new { message = "Product not found." });

            var categoryExists = await _context.Categories.AnyAsync(c => c.Id == model.CategoryId);
            if (!categoryExists)
                return BadRequest(new { message = "Invalid CategoryId." });

            product.NameEn = model.NameEn;
            product.NameAr = model.NameAr;
            product.DescriptionEn = model.DescriptionEn;
            product.DescriptionAr = model.DescriptionAr;
            product.Price = model.Price;
            product.ImageUrl = string.IsNullOrWhiteSpace(model.ImageUrl)
                ? "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80"
                : model.ImageUrl;
            product.IsAvailable = model.IsAvailable;
            product.CategoryId = model.CategoryId;

            await _context.SaveChangesAsync();

            // Re-load category in case it changed
            await _context.Entry(product).Reference(p => p.Category).LoadAsync();

            return Ok(ToDto(product));
        }

        // DELETE: api/Products/5
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
                return NotFound(new { message = "Product not found." });

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Product deleted successfully." });
        }
    }
}
