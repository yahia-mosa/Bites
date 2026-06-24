using FoodOrdering.Api.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace FoodOrdering.Api.Data
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<Category> Categories { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            // Configure decimal precision
            builder.Entity<Product>()
                .Property(p => p.Price)
                .HasColumnType("decimal(18,2)");

            builder.Entity<Order>()
                .Property(o => o.TotalAmount)
                .HasColumnType("decimal(18,2)");

            builder.Entity<OrderItem>()
                .Property(oi => oi.UnitPrice)
                .HasColumnType("decimal(18,2)");

            // Relationships
            builder.Entity<Product>()
                .HasOne(p => p.Category)
                .WithMany(c => c.Products)
                .HasForeignKey(p => p.CategoryId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<OrderItem>()
                .HasOne(oi => oi.Order)
                .WithMany(o => o.Items)
                .HasForeignKey(oi => oi.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<OrderItem>()
                .HasOne(oi => oi.Product)
                .WithMany()
                .HasForeignKey(oi => oi.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            // Seed Categories
            builder.Entity<Category>().HasData(
                new Category { Id = 1, NameEn = "Pizza", NameAr = "بيتزا", ImageUrl = "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80" },
                new Category { Id = 2, NameEn = "Burgers", NameAr = "برجر", ImageUrl = "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80" },
                new Category { Id = 3, NameEn = "Appetizers", NameAr = "مقبلات", ImageUrl = "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&w=600&q=80" },
                new Category { Id = 4, NameEn = "Desserts", NameAr = "حلويات", ImageUrl = "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80" },
                new Category { Id = 5, NameEn = "Drinks", NameAr = "مشروبات", ImageUrl = "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80" }
            );

            // Seed Products — 4 per category
            builder.Entity<Product>().HasData(

                // ── PIZZA (CategoryId = 1) ──────────────────────────────────
                new Product
                {
                    Id = 1, CategoryId = 1,
                    NameEn = "Margherita Pizza", NameAr = "بيتزا مارغريتا",
                    DescriptionEn = "Classic pizza with tomato sauce, fresh mozzarella, and organic basil.",
                    DescriptionAr = "بيتزا كلاسيكية مع صلصة الطماطم، جبن الموزاريلا الطازج، والريحان العضوي.",
                    Price = 9.99m,
                    ImageUrl = "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },
                new Product
                {
                    Id = 2, CategoryId = 1,
                    NameEn = "Pepperoni Pizza", NameAr = "بيتزا بيبيروني",
                    DescriptionEn = "Spicy beef pepperoni, mozzarella cheese, and signature tomato sauce on a crispy crust.",
                    DescriptionAr = "بيبيروني بقري حار، جبن الموزاريلا، وصلصة الطماطم المميزة على عجينة مقرمشة.",
                    Price = 12.99m,
                    ImageUrl = "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },
                new Product
                {
                    Id = 3, CategoryId = 1,
                    NameEn = "BBQ Chicken Pizza", NameAr = "بيتزا الدجاج بصلصة الباربكيو",
                    DescriptionEn = "Grilled chicken, BBQ sauce, red onions, cilantro, and smoked gouda cheese.",
                    DescriptionAr = "دجاج مشوي، صلصة باربكيو، بصل أحمر، كزبرة، وجبن جودا مدخن.",
                    Price = 13.99m,
                    ImageUrl = "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },
                new Product
                {
                    Id = 4, CategoryId = 1,
                    NameEn = "Four Cheese Pizza", NameAr = "بيتزا أربعة أجبان",
                    DescriptionEn = "Indulgent blend of mozzarella, cheddar, gorgonzola, and parmesan on garlic cream base.",
                    DescriptionAr = "مزيج فاخر من الموزاريلا، الشيدر، الغورغونزولا، والبارميزان على قاعدة كريمة الثوم.",
                    Price = 14.49m,
                    ImageUrl = "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },

                // ── BURGERS (CategoryId = 2) ─────────────────────────────────
                new Product
                {
                    Id = 5, CategoryId = 2,
                    NameEn = "Classic Cheeseburger", NameAr = "تشيز برجر كلاسيك",
                    DescriptionEn = "Flame-grilled beef patty with cheddar, lettuce, tomato, pickles, and burger sauce.",
                    DescriptionAr = "شريحة لحم بقري مشوية مع جبن الشيدر، الخس، الطماطم، المخلل، وصلصة البرجر.",
                    Price = 8.49m,
                    ImageUrl = "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },
                new Product
                {
                    Id = 6, CategoryId = 2,
                    NameEn = "Double Smash Burger", NameAr = "برجر سماش مزدوج",
                    DescriptionEn = "Two smashed beef patties, American cheese, caramelized onions, and special sauce.",
                    DescriptionAr = "شريحتا لحم سماش، جبن أمريكي، بصل كراميل، وصلصة خاصة.",
                    Price = 12.49m,
                    ImageUrl = "https://images.unsplash.com/photo-1586816001966-79b736744398?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },
                new Product
                {
                    Id = 7, CategoryId = 2,
                    NameEn = "Crispy Chicken Burger", NameAr = "برجر دجاج مقرمش",
                    DescriptionEn = "Crunchy fried chicken fillet, spicy mayo, coleslaw, and pickles on a brioche bun.",
                    DescriptionAr = "شريحة دجاج مقلية مقرمشة، مايونيز حار، كول سلو، ومخلل في خبز بريوش.",
                    Price = 10.99m,
                    ImageUrl = "https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },
                new Product
                {
                    Id = 8, CategoryId = 2,
                    NameEn = "Mushroom Swiss Burger", NameAr = "برجر الفطر والجبن السويسري",
                    DescriptionEn = "Juicy beef patty topped with sautéed mushrooms, Swiss cheese, and truffle aioli.",
                    DescriptionAr = "شريحة لحم عصيرية مع فطر مقلي، جبن سويسري، وأيولي الكمأة.",
                    Price = 11.99m,
                    ImageUrl = "https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },

                // ── APPETIZERS (CategoryId = 3) ──────────────────────────────
                new Product
                {
                    Id = 9, CategoryId = 3,
                    NameEn = "Loaded French Fries", NameAr = "بطاطس مقلية محملة",
                    DescriptionEn = "Golden fries topped with melted cheddar, jalapeños, and ranch dressing.",
                    DescriptionAr = "بطاطس ذهبية مع جبن الشيدر، الهالبينو، وصلصة الرانش.",
                    Price = 5.99m,
                    ImageUrl = "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },
                new Product
                {
                    Id = 10, CategoryId = 3,
                    NameEn = "Mozzarella Sticks", NameAr = "أصابع الموزاريلا",
                    DescriptionEn = "Six crispy breaded mozzarella sticks served with warm marinara dipping sauce.",
                    DescriptionAr = "ستة أصابع موزاريلا مقرمشة مع صلصة المارينارا الدافئة.",
                    Price = 6.49m,
                    ImageUrl = "https://images.unsplash.com/photo-1531749668029-2db88e4b76ce?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },
                new Product
                {
                    Id = 11, CategoryId = 3,
                    NameEn = "Crispy Chicken Wings", NameAr = "أجنحة دجاج مقرمشة",
                    DescriptionEn = "Eight wings tossed in buffalo sauce, served with blue cheese dip and celery.",
                    DescriptionAr = "ثمانية أجنحة بصلصة البفالو، تقدم مع صلصة الجبن الأزرق والكرفس.",
                    Price = 8.99m,
                    ImageUrl = "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },
                new Product
                {
                    Id = 12, CategoryId = 3,
                    NameEn = "Garlic Bread", NameAr = "خبز الثوم",
                    DescriptionEn = "Toasted baguette with garlic butter, parsley, and a sprinkle of parmesan cheese.",
                    DescriptionAr = "خبز فرنسي محمص مع زبدة الثوم، البقدونس، ورشة من البارميزان.",
                    Price = 3.99m,
                    ImageUrl = "https://images.unsplash.com/photo-1619531040576-f9416740661e?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },

                // ── DESSERTS (CategoryId = 4) ────────────────────────────────
                new Product
                {
                    Id = 13, CategoryId = 4,
                    NameEn = "Chocolate Lava Cake", NameAr = "كيكة الشوكولاتة الذائبة",
                    DescriptionEn = "Warm chocolate cake with a rich molten center, served with vanilla ice cream.",
                    DescriptionAr = "كيكة شوكولاتة دافئة مع مركز ذائب، تقدم مع آيس كريم الفانيليا.",
                    Price = 6.99m,
                    ImageUrl = "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },
                new Product
                {
                    Id = 14, CategoryId = 4,
                    NameEn = "Classic Cheesecake", NameAr = "تشيزكيك كلاسيك",
                    DescriptionEn = "Creamy New York-style cheesecake on a buttery graham cracker crust with berry compote.",
                    DescriptionAr = "تشيزكيك كريمي على طريقة نيويورك مع قاعدة البسكويت وصلصة التوت.",
                    Price = 5.99m,
                    ImageUrl = "https://images.unsplash.com/photo-1567171466295-4afa63d45416?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },
                new Product
                {
                    Id = 15, CategoryId = 4,
                    NameEn = "Tiramisu", NameAr = "تيراميسو",
                    DescriptionEn = "Layers of espresso-soaked ladyfingers and mascarpone cream, dusted with cocoa powder.",
                    DescriptionAr = "طبقات من بسكويت سافويارد المنقوع بالإسبريسو وكريمة الماسكاربوني مع الكاكاو.",
                    Price = 7.49m,
                    ImageUrl = "https://images.unsplash.com/photo-1586040851770-39c3aa09e37f?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },
                new Product
                {
                    Id = 16, CategoryId = 4,
                    NameEn = "Nutella Waffle", NameAr = "وافل النوتيلا",
                    DescriptionEn = "Crispy Belgian waffle loaded with Nutella, sliced banana, and powdered sugar.",
                    DescriptionAr = "وافل بلجيكي مقرمش مع النوتيلا، شرائح الموز، والسكر المطحون.",
                    Price = 5.49m,
                    ImageUrl = "https://images.unsplash.com/photo-1562376552-0d160a2f238d?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },

                // ── DRINKS (CategoryId = 5) ──────────────────────────────────
                new Product
                {
                    Id = 17, CategoryId = 5,
                    NameEn = "Fresh Lemon Mint", NameAr = "ليمون ونعناع طازج",
                    DescriptionEn = "Refreshing blend of fresh lemon juice, mint leaves, crushed ice, and simple syrup.",
                    DescriptionAr = "مزيج منعش من عصير الليمون الطازج، أوراق النعناع، الثلج المجروش، والقطر.",
                    Price = 3.99m,
                    ImageUrl = "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },
                new Product
                {
                    Id = 18, CategoryId = 5,
                    NameEn = "Mango Smoothie", NameAr = "سموذي المانجو",
                    DescriptionEn = "Thick and creamy mango smoothie blended with yogurt and a hint of cardamom.",
                    DescriptionAr = "سموذي مانجو كثيف وكريمي مخلوط بالزبادي وقليل من الهيل.",
                    Price = 4.49m,
                    ImageUrl = "https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },
                new Product
                {
                    Id = 19, CategoryId = 5,
                    NameEn = "Iced Caramel Latte", NameAr = "لاتيه كراميل مثلج",
                    DescriptionEn = "Double espresso over ice with caramel sauce and creamy oat milk.",
                    DescriptionAr = "إسبريسو مزدوج على الثلج مع صلصة الكراميل وحليب الشوفان الكريمي.",
                    Price = 5.49m,
                    ImageUrl = "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                },
                new Product
                {
                    Id = 20, CategoryId = 5,
                    NameEn = "Strawberry Milkshake", NameAr = "ميلك شيك الفراولة",
                    DescriptionEn = "Thick strawberry milkshake made with real berries, vanilla ice cream, and fresh cream.",
                    DescriptionAr = "ميلك شيك فراولة كثيف مصنوع من التوت الطازج، آيس كريم الفانيليا، والكريمة الطازجة.",
                    Price = 5.99m,
                    ImageUrl = "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
                    IsAvailable = true
                }
            );
        }
    }
}
