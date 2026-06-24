using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace FoodOrdering.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddMoreProducts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "DescriptionAr", "DescriptionEn" },
                values: new object[] { "بيبيروني بقري حار، جبن الموزاريلا، وصلصة الطماطم المميزة على عجينة مقرمشة.", "Spicy beef pepperoni, mozzarella cheese, and signature tomato sauce on a crispy crust." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 3,
                column: "DescriptionEn",
                value: "Grilled chicken, BBQ sauce, red onions, cilantro, and smoked gouda cheese.");

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 4,
                columns: new[] { "CategoryId", "DescriptionAr", "DescriptionEn", "ImageUrl", "NameAr", "NameEn", "Price" },
                values: new object[] { 1, "مزيج فاخر من الموزاريلا، الشيدر، الغورغونزولا، والبارميزان على قاعدة كريمة الثوم.", "Indulgent blend of mozzarella, cheddar, gorgonzola, and parmesan on garlic cream base.", "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80", "بيتزا أربعة أجبان", "Four Cheese Pizza", 14.49m });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 5,
                columns: new[] { "DescriptionAr", "DescriptionEn", "ImageUrl", "NameAr", "NameEn", "Price" },
                values: new object[] { "شريحة لحم بقري مشوية مع جبن الشيدر، الخس، الطماطم، المخلل، وصلصة البرجر.", "Flame-grilled beef patty with cheddar, lettuce, tomato, pickles, and burger sauce.", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80", "تشيز برجر كلاسيك", "Classic Cheeseburger", 8.49m });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 6,
                columns: new[] { "CategoryId", "DescriptionAr", "DescriptionEn", "ImageUrl", "NameAr", "NameEn", "Price" },
                values: new object[] { 2, "شريحتا لحم سماش، جبن أمريكي، بصل كراميل، وصلصة خاصة.", "Two smashed beef patties, American cheese, caramelized onions, and special sauce.", "https://images.unsplash.com/photo-1586816001966-79b736744398?auto=format&fit=crop&w=600&q=80", "برجر سماش مزدوج", "Double Smash Burger", 12.49m });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 7,
                columns: new[] { "CategoryId", "DescriptionAr", "DescriptionEn", "ImageUrl", "NameAr", "NameEn", "Price" },
                values: new object[] { 2, "شريحة دجاج مقلية مقرمشة، مايونيز حار، كول سلو، ومخلل في خبز بريوش.", "Crunchy fried chicken fillet, spicy mayo, coleslaw, and pickles on a brioche bun.", "https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?auto=format&fit=crop&w=600&q=80", "برجر دجاج مقرمش", "Crispy Chicken Burger", 10.99m });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 8,
                columns: new[] { "CategoryId", "DescriptionAr", "DescriptionEn", "ImageUrl", "NameAr", "NameEn", "Price" },
                values: new object[] { 2, "شريحة لحم عصيرية مع فطر مقلي، جبن سويسري، وأيولي الكمأة.", "Juicy beef patty topped with sautéed mushrooms, Swiss cheese, and truffle aioli.", "https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=600&q=80", "برجر الفطر والجبن السويسري", "Mushroom Swiss Burger", 11.99m });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 9,
                columns: new[] { "CategoryId", "DescriptionAr", "DescriptionEn", "ImageUrl", "NameAr", "NameEn", "Price" },
                values: new object[] { 3, "بطاطس ذهبية مع جبن الشيدر، الهالبينو، وصلصة الرانش.", "Golden fries topped with melted cheddar, jalapeños, and ranch dressing.", "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80", "بطاطس مقلية محملة", "Loaded French Fries", 5.99m });

            migrationBuilder.InsertData(
                table: "Products",
                columns: new[] { "Id", "CategoryId", "DescriptionAr", "DescriptionEn", "ImageUrl", "IsAvailable", "NameAr", "NameEn", "Price" },
                values: new object[,]
                {
                    { 10, 3, "ستة أصابع موزاريلا مقرمشة مع صلصة المارينارا الدافئة.", "Six crispy breaded mozzarella sticks served with warm marinara dipping sauce.", "https://images.unsplash.com/photo-1531749668029-2db88e4b76ce?auto=format&fit=crop&w=600&q=80", true, "أصابع الموزاريلا", "Mozzarella Sticks", 6.49m },
                    { 11, 3, "ثمانية أجنحة بصلصة البفالو، تقدم مع صلصة الجبن الأزرق والكرفس.", "Eight wings tossed in buffalo sauce, served with blue cheese dip and celery.", "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=600&q=80", true, "أجنحة دجاج مقرمشة", "Crispy Chicken Wings", 8.99m },
                    { 12, 3, "خبز فرنسي محمص مع زبدة الثوم، البقدونس، ورشة من البارميزان.", "Toasted baguette with garlic butter, parsley, and a sprinkle of parmesan cheese.", "https://images.unsplash.com/photo-1619531040576-f9416740661e?auto=format&fit=crop&w=600&q=80", true, "خبز الثوم", "Garlic Bread", 3.99m },
                    { 13, 4, "كيكة شوكولاتة دافئة مع مركز ذائب، تقدم مع آيس كريم الفانيليا.", "Warm chocolate cake with a rich molten center, served with vanilla ice cream.", "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80", true, "كيكة الشوكولاتة الذائبة", "Chocolate Lava Cake", 6.99m },
                    { 14, 4, "تشيزكيك كريمي على طريقة نيويورك مع قاعدة البسكويت وصلصة التوت.", "Creamy New York-style cheesecake on a buttery graham cracker crust with berry compote.", "https://images.unsplash.com/photo-1567171466295-4afa63d45416?auto=format&fit=crop&w=600&q=80", true, "تشيزكيك كلاسيك", "Classic Cheesecake", 5.99m },
                    { 15, 4, "طبقات من بسكويت سافويارد المنقوع بالإسبريسو وكريمة الماسكاربوني مع الكاكاو.", "Layers of espresso-soaked ladyfingers and mascarpone cream, dusted with cocoa powder.", "https://images.unsplash.com/photo-1586040851770-39c3aa09e37f?auto=format&fit=crop&w=600&q=80", true, "تيراميسو", "Tiramisu", 7.49m },
                    { 16, 4, "وافل بلجيكي مقرمش مع النوتيلا، شرائح الموز، والسكر المطحون.", "Crispy Belgian waffle loaded with Nutella, sliced banana, and powdered sugar.", "https://images.unsplash.com/photo-1562376552-0d160a2f238d?auto=format&fit=crop&w=600&q=80", true, "وافل النوتيلا", "Nutella Waffle", 5.49m },
                    { 17, 5, "مزيج منعش من عصير الليمون الطازج، أوراق النعناع، الثلج المجروش، والقطر.", "Refreshing blend of fresh lemon juice, mint leaves, crushed ice, and simple syrup.", "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80", true, "ليمون ونعناع طازج", "Fresh Lemon Mint", 3.99m },
                    { 18, 5, "سموذي مانجو كثيف وكريمي مخلوط بالزبادي وقليل من الهيل.", "Thick and creamy mango smoothie blended with yogurt and a hint of cardamom.", "https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80", true, "سموذي المانجو", "Mango Smoothie", 4.49m },
                    { 19, 5, "إسبريسو مزدوج على الثلج مع صلصة الكراميل وحليب الشوفان الكريمي.", "Double espresso over ice with caramel sauce and creamy oat milk.", "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80", true, "لاتيه كراميل مثلج", "Iced Caramel Latte", 5.49m },
                    { 20, 5, "ميلك شيك فراولة كثيف مصنوع من التوت الطازج، آيس كريم الفانيليا، والكريمة الطازجة.", "Thick strawberry milkshake made with real berries, vanilla ice cream, and fresh cream.", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80", true, "ميلك شيك الفراولة", "Strawberry Milkshake", 5.99m }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 10);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 11);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 12);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 13);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 14);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 15);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 16);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 17);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 18);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 19);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 20);

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "DescriptionAr", "DescriptionEn" },
                values: new object[] { "بيبيروني بقري حار، جبن الموزاريلا، وصلصة الطماطم المميزة لدينا.", "Spicy beef pepperoni, mozzarella cheese, and signature tomato sauce." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 3,
                column: "DescriptionEn",
                value: "Grilled chicken, BBQ sauce, red onions, cilantro, and smoked gouda.");

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 4,
                columns: new[] { "CategoryId", "DescriptionAr", "DescriptionEn", "ImageUrl", "NameAr", "NameEn", "Price" },
                values: new object[] { 2, "شريحة لحم بقري مشوية على اللهب مع جبن الشيدر، الخس، الطماطم، المخلل، وصلصة البرجر.", "Flame-grilled beef patty with cheddar cheese, lettuce, tomato, pickles, and burger sauce.", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80", "تشيز برجر كلاسيك", "Classic Cheeseburger", 8.49m });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 5,
                columns: new[] { "DescriptionAr", "DescriptionEn", "ImageUrl", "NameAr", "NameEn", "Price" },
                values: new object[] { "شريحتا دجاج مقرمش، مايونيز حار، خس، وجبن سويسري في خبز البريوش.", "Two crispy chicken fillets, spicy mayo, lettuce, and swiss cheese on a brioche bun.", "https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?auto=format&fit=crop&w=600&q=80", "برجر دجاج مقرمش مزدوج", "Double Crispy Chicken Burger", 10.99m });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 6,
                columns: new[] { "CategoryId", "DescriptionAr", "DescriptionEn", "ImageUrl", "NameAr", "NameEn", "Price" },
                values: new object[] { 3, "بطاطس ذهبية مقلية مغطاة بجبن الشيدر الذائب، الهالبينو، قطع اللحم المقدد، وصلصة الرانش.", "Golden fries topped with melted cheddar, jalapenos, bacon bits, and ranch dressing.", "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80", "بطاطس مقلية محملة", "Loaded French Fries", 5.99m });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 7,
                columns: new[] { "CategoryId", "DescriptionAr", "DescriptionEn", "ImageUrl", "NameAr", "NameEn", "Price" },
                values: new object[] { 3, "ستة أصابع موزاريلا مقرمشة مغطاة بالبقسماط تقدم مع صلصة المارينارا الدافئة.", "Six crispy breaded mozzarella sticks served with warm marinara dipping sauce.", "https://images.unsplash.com/photo-1531749668029-2db88e4b76ce?auto=format&fit=crop&w=600&q=80", "أصابع الموزاريلا", "Mozzarella Sticks", 6.49m });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 8,
                columns: new[] { "CategoryId", "DescriptionAr", "DescriptionEn", "ImageUrl", "NameAr", "NameEn", "Price" },
                values: new object[] { 4, "كيكة شوكولاتة دافئة مع مركز غني بالشوكولاتة الذائبة، تقدم مع آيس كريم الفانيليا.", "Warm chocolate cake with a rich molten chocolate center, served with vanilla ice cream.", "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80", "كيكة الشوكولاتة الذائبة", "Chocolate Lava Cake", 6.99m });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 9,
                columns: new[] { "CategoryId", "DescriptionAr", "DescriptionEn", "ImageUrl", "NameAr", "NameEn", "Price" },
                values: new object[] { 5, "مزيج منعش من عصير الليمون الطازج، أوراق النعناع، الثلج المجروش، والقطر.", "Refreshing blend of fresh lemon juice, mint leaves, crushed ice, and simple syrup.", "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80", "ليمون ونعناع طازج", "Fresh Lemon Mint", 3.99m });
        }
    }
}
