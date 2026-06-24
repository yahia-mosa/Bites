using FoodOrdering.Api.Data;
using FoodOrdering.Api.Hubs;
using FoodOrdering.Api.Models;
using FoodOrdering.Api.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.IdentityModel.Tokens;
using System;
using System.Text;
using System.Threading.Tasks;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();

// Configure CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost:5174", "https://localhost:5173", "https://localhost:5174")
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials()
              .SetIsOriginAllowed((host) => true);
    });
});

// Configure SQL Server Database Context
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(connectionString));

// Configure Identity
builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
{
    options.Password.RequireDigit = true;
    options.Password.RequireLowercase = true;
    options.Password.RequireUppercase = true;
    options.Password.RequiredLength = 6;
    options.Password.RequireNonAlphanumeric = false;
})
.AddEntityFrameworkStores<ApplicationDbContext>()
.AddDefaultTokenProviders();

// Configure JWT Authentication
var jwtSecret = builder.Configuration["Jwt:Key"] ?? "SuperSecretKey_ForFoodOrderingSystemPrototype_2026_DotNet8PlusReactViteTailwindApp";
var key = Encoding.ASCII.GetBytes(jwtSecret);

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key),
        ValidateIssuer = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "FoodOrderingIssuer",
        ValidateAudience = true,
        ValidAudience = builder.Configuration["Jwt:Audience"] ?? "FoodOrderingAudience",
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
    };
});

// Register custom services
builder.Services.AddScoped<StripePaymentService>();

// Add SignalR
builder.Services.AddSignalR();

// Add OpenAPI/Swagger explorer
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// Enable CORS
app.UseCors("AllowAll");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Map SignalR Hub
app.MapHub<OrderHub>("/hubs/order");

// Apply migrations and seed data programmatically
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<ApplicationDbContext>();
        
        // Wait and retry db migration to allow SQL Server to spin up if needed
        Console.WriteLine("Applying migrations...");
        context.Database.Migrate();
        Console.WriteLine("Migrations applied successfully.");

        // Seed Roles and Users
        var roleManager = services.GetRequiredService<RoleManager<IdentityRole>>();
        var userManager = services.GetRequiredService<UserManager<ApplicationUser>>();
        await SeedIdentityData(roleManager, userManager);
    }
    catch (Exception ex)
    {
        Console.WriteLine($"An error occurred during database migration or seeding: {ex.Message}");
    }
}

app.Run();

async Task SeedIdentityData(RoleManager<IdentityRole> roleManager, UserManager<ApplicationUser> userManager)
{
    string[] roleNames = { "Admin", "Customer" };
    foreach (var roleName in roleNames)
    {
        if (!await roleManager.RoleExistsAsync(roleName))
        {
            await roleManager.CreateAsync(new IdentityRole(roleName));
            Console.WriteLine($"Role '{roleName}' created.");
        }
    }

    // Seed Admin
    var adminEmail = "admin@food.com";
    var adminUser = await userManager.FindByEmailAsync(adminEmail);
    if (adminUser == null)
    {
        adminUser = new ApplicationUser
        {
            UserName = adminEmail,
            Email = adminEmail,
            FullName = "App Admin",
            Address = "123 Admin Headquarter St, Cairo, Egypt",
            PhoneNumber = "+201000000000",
            EmailConfirmed = true
        };
        var createAdminResult = await userManager.CreateAsync(adminUser, "Admin123!");
        if (createAdminResult.Succeeded)
        {
            await userManager.AddToRoleAsync(adminUser, "Admin");
            Console.WriteLine("Admin user seeded.");
        }
        else
        {
            Console.WriteLine("Failed to seed Admin user.");
        }
    }

    // Seed Customer
    var customerEmail = "customer@food.com";
    var customerUser = await userManager.FindByEmailAsync(customerEmail);
    if (customerUser == null)
    {
        customerUser = new ApplicationUser
        {
            UserName = customerEmail,
            Email = customerEmail,
            FullName = "Ahmed Ali",
            Address = "456 El Tahrir Square, Cairo, Egypt",
            PhoneNumber = "+201200000000",
            EmailConfirmed = true
        };
        var createCustomerResult = await userManager.CreateAsync(customerUser, "Customer123!");
        if (createCustomerResult.Succeeded)
        {
            await userManager.AddToRoleAsync(customerUser, "Customer");
            Console.WriteLine("Customer user seeded.");
        }
        else
        {
            Console.WriteLine("Failed to seed Customer user.");
        }
    }
}
