using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;

namespace FoodOrdering.Api.Models
{
    public class Order
    {
        public int Id { get; set; }
        public string UserId { get; set; } = string.Empty;
        public ApplicationUser? User { get; set; }
        public DateTime OrderDate { get; set; } = DateTime.UtcNow;

        [Column(TypeName = "decimal(18,2)")]
        public decimal TotalAmount { get; set; }
        public string PaymentMethod { get; set; } = "COD"; // "COD" or "Stripe"
        public string PaymentStatus { get; set; } = "Pending"; // "Pending", "Paid", "Failed"
        public string OrderStatus { get; set; } = "Pending"; // "Pending", "Preparing", "OutForDelivery", "Delivered", "Cancelled"
        
        public string Address { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string StripePaymentIntentId { get; set; } = string.Empty;

        public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
    }
}
