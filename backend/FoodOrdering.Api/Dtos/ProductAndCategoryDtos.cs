using System.ComponentModel.DataAnnotations;

namespace FoodOrdering.Api.Dtos
{
    public class CategoryCreateDto
    {
        [Required]
        public string NameEn { get; set; } = string.Empty;
        
        [Required]
        public string NameAr { get; set; } = string.Empty;
        
        public string ImageUrl { get; set; } = string.Empty;
    }

    public class ProductCreateDto
    {
        [Required]
        public string NameEn { get; set; } = string.Empty;
        
        [Required]
        public string NameAr { get; set; } = string.Empty;
        
        [Required]
        public string DescriptionEn { get; set; } = string.Empty;
        
        [Required]
        public string DescriptionAr { get; set; } = string.Empty;
        
        [Required]
        [Range(0.01, 10000.00)]
        public decimal Price { get; set; }
        
        public string ImageUrl { get; set; } = string.Empty;
        
        public bool IsAvailable { get; set; } = true;
        
        [Required]
        public int CategoryId { get; set; }
    }

    // DTO returned to the client — avoids circular reference / System.Text serialization bug
    public class CategoryDto
    {
        public int Id { get; set; }
        public string NameEn { get; set; } = string.Empty;
        public string NameAr { get; set; } = string.Empty;
        public string ImageUrl { get; set; } = string.Empty;
    }

    public class ProductResponseDto
    {
        public int Id { get; set; }
        public string NameEn { get; set; } = string.Empty;
        public string NameAr { get; set; } = string.Empty;
        public string DescriptionEn { get; set; } = string.Empty;
        public string DescriptionAr { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public bool IsAvailable { get; set; }
        public int CategoryId { get; set; }
        public CategoryDto? Category { get; set; }
    }
}
