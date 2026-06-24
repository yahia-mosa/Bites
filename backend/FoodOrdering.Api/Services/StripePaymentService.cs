using Stripe;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;

namespace FoodOrdering.Api.Services
{
    public class StripePaymentService
    {
        private readonly string _secretKey;
        private readonly bool _useMock;

        public StripePaymentService(IConfiguration configuration)
        {
            _secretKey = configuration["Stripe:SecretKey"] ?? "";
            
            if (string.IsNullOrWhiteSpace(_secretKey) || _secretKey == "YOUR_STRIPE_SECRET_KEY")
            {
                _useMock = true;
                Console.WriteLine("Warning: Stripe:SecretKey is empty or default. StripePaymentService will run in MOCK mode.");
            }
            else
            {
                StripeConfiguration.ApiKey = _secretKey;
                _useMock = false;
            }
        }

        public async Task<(string ClientSecret, string PaymentIntentId)> CreatePaymentIntentAsync(decimal amount, string currency = "usd")
        {
            if (_useMock)
            {
                // Simulate network latency
                await Task.Delay(200);
                string mockIntentId = "pi_mock_" + Guid.NewGuid().ToString().Replace("-", "").Substring(0, 16);
                string mockSecret = mockIntentId + "_secret_mock" + Guid.NewGuid().ToString().Replace("-", "").Substring(0, 8);
                return (mockSecret, mockIntentId);
            }

            var options = new PaymentIntentCreateOptions
            {
                Amount = (long)(amount * 100), // Stripe expects amounts in cents
                Currency = currency,
                PaymentMethodTypes = new List<string> { "card" }
            };

            var service = new PaymentIntentService();
            var paymentIntent = await service.CreateAsync(options);

            return (paymentIntent.ClientSecret, paymentIntent.Id);
        }
    }
}
