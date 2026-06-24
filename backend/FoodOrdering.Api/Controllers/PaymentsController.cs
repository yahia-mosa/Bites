using FoodOrdering.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;
using System.Threading.Tasks;

namespace FoodOrdering.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class PaymentsController : ControllerBase
    {
        private readonly StripePaymentService _paymentService;

        public PaymentsController(StripePaymentService paymentService)
        {
            _paymentService = paymentService;
        }

        [HttpPost("create-intent")]
        public async Task<IActionResult> CreatePaymentIntent([FromBody] PaymentRequestDto model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (model.Amount <= 0)
                return BadRequest(new { message = "Amount must be greater than zero." });

            try
            {
                var (clientSecret, paymentIntentId) = await _paymentService.CreatePaymentIntentAsync(model.Amount, model.Currency);
                
                return Ok(new
                {
                    clientSecret,
                    paymentIntentId
                });
            }
            catch (System.Exception ex)
            {
                return BadRequest(new { message = "Stripe Error: " + ex.Message });
            }
        }
    }

    public class PaymentRequestDto
    {
        [Required]
        [Range(0.01, 100000)]
        public decimal Amount { get; set; }

        public string Currency { get; set; } = "usd";
    }
}
