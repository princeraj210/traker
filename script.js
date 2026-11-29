document.addEventListener('DOMContentLoaded', () => {
    initStickyCta();
    initFaqAccordion();
    checkPaymentSuccess();
});

function initFaqAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            faqItems.forEach(faq => faq.classList.remove('active'));
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
}

function initStickyCta() {
    const stickyCta = document.querySelector('.sticky-cta');
    const heroBtn = document.querySelector('.hero-section .btn-primary');
    const finalSection = document.querySelector('.final-cta-section');
    const finalBtn = finalSection ? finalSection.querySelector('.final-btn') : null;

    if (!stickyCta || !heroBtn) return;

    window.addEventListener('scroll', () => {
        const heroRect = heroBtn.getBoundingClientRect();
        let pastHero = heroRect.bottom < 0;
        let beforeFinal = true;

        if (finalBtn) {
            const finalBtnRect = finalBtn.getBoundingClientRect();
            if (finalBtnRect.top < window.innerHeight) {
                beforeFinal = false;
            }
        }

        if (pastHero && beforeFinal) {
            stickyCta.classList.add('visible');
        } else {
            stickyCta.classList.remove('visible');
        }
    });
}

// Checkout Modal Logic
const tiers = {
    '1month': { price: 39, label: 'Ultimate Habit Tracker (1 Month Access)' },
    '6months': { price: 99, label: 'Ultimate Habit Tracker (6 Months Access)' },
    'lifetime': { price: 149, label: 'Ultimate Habit Tracker (Lifetime Access)' }
};

let currentBasePrice = 149;
let currentBaseLabel = 'Ultimate Habit Tracker (Lifetime Access)';

function openCheckoutModal(event) {
    event.preventDefault();
    document.getElementById("checkoutModal").style.display = "block";
    document.body.style.overflow = "hidden";
}

function closeCheckoutModal() {
    document.getElementById("checkoutModal").style.display = "none";
    document.body.style.overflow = "auto";
}

function selectTier(tierId) {
    document.querySelectorAll('.tier-card').forEach(card => card.classList.remove('selected'));
    
    const selectedCard = document.querySelector(`input#tier-${tierId}`).closest('.tier-card');
    selectedCard.classList.add('selected');
    document.getElementById(`tier-${tierId}`).checked = true;

    const tierData = tiers[tierId];
    currentBasePrice = tierData.price;
    currentBaseLabel = tierData.label;

    document.getElementById('selectedTierLabel').textContent = currentBaseLabel;
    document.getElementById('summaryPrice').textContent = `₹${currentBasePrice}`;
    document.getElementById('totalPrice').textContent = `₹${currentBasePrice}`;
}

function handleCheckout(event) {
    event.preventDefault();
    
    // Hide first checkout modal
    document.getElementById("checkoutModal").style.display = "none";
    
    // Show upsell modal
    document.getElementById("upsellModal").style.display = "block";
    
    // Setup initial values for upsell
    updateUpsellTotal();
}

function closeUpsellModal() {
    document.getElementById("upsellModal").style.display = "none";
    document.body.style.overflow = "auto";
}

function updateUpsellTotal() {
    const checkboxes = document.querySelectorAll('.upsell-checkbox');
    let additionalTotal = 0;
    let addedItemsHtml = '';
    
    checkboxes.forEach((cb) => {
        if (cb.checked) {
            const card = cb.closest('.upsell-card');
            const price = parseInt(card.dataset.price);
            const title = card.querySelector('.upsell-title').textContent;
            additionalTotal += price;
            
            addedItemsHtml += `
                <div class="summary-row" style="margin-top: 8px;">
                    <span class="product-name" style="color: #666; font-size: 12px;">+ ${title}</span>
                    <span style="color: #666; font-size: 12px;">₹${price}</span>
                </div>
            `;
        }
    });

    document.getElementById('upsellBaseProduct').textContent = currentBaseLabel;
    document.getElementById('upsellBasePrice').textContent = `₹${currentBasePrice}`;
    
    document.getElementById('upsellAddedItems').innerHTML = addedItemsHtml;
    
    const total = currentBasePrice + additionalTotal;
    document.getElementById('upsellTotalPrice').textContent = `₹${total}`;
}

function finalCheckout() {
    // Hide upsell modal
    document.getElementById("upsellModal").style.display = "none";
    
    // Show scanner modal
    document.getElementById("scannerModal").style.display = "block";
}

function closeScannerModal() {
    document.getElementById("scannerModal").style.display = "none";
    document.body.style.overflow = "auto";
}

function openThankYouModal(paymentId) {
    const checkoutModal = document.getElementById("checkoutModal");
    if (checkoutModal) checkoutModal.style.display = "none";

    const paymentIdEl = document.getElementById("thankYouPaymentId");
    if (paymentIdEl) {
        if (paymentId) {
            paymentIdEl.textContent = `Payment ID: ${paymentId}`;
            paymentIdEl.style.display = "block";
        } else {
            paymentIdEl.style.display = "none";
        }
    }

    const thankYouModal = document.getElementById("thankYouModal");
    if (thankYouModal) {
        thankYouModal.style.display = "block";
        document.body.style.overflow = "hidden";
    }
}

function closeThankYouModal() {
    const thankYouModal = document.getElementById("thankYouModal");
    if (thankYouModal) {
        thankYouModal.style.display = "none";
        document.body.style.overflow = "auto";
    }
}

function checkPaymentSuccess() {
    const params = new URLSearchParams(window.location.search);
    const paymentId = params.get("razorpay_payment_id");
    const paymentStatus = params.get("payment");

    if (paymentStatus === "success" || paymentId) {
        openThankYouModal(paymentId);
    }
}

// Fallback listener for Razorpay postMessage events
window.addEventListener("message", (event) => {
    if (!event.origin || !event.origin.includes("razorpay.com")) return;
    try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (!data || typeof data !== "object") return;

        const paymentId =
            data.razorpay_payment_id ||
            (data.payload && data.payload.payment && data.payload.payment.entity && data.payload.payment.entity.id) ||
            (data.data && data.data.razorpay_payment_id) ||
            "";

        const isSuccessEvent =
            data.event === "payment.success" ||
            data.event === "payment.authorized" ||
            data.event === "payment.captured" ||
            data.type === "razorpay_payment_success";

        if (isSuccessEvent || paymentId) {
            const target = paymentId
                ? `thank-you.html?razorpay_payment_id=${encodeURIComponent(paymentId)}`
                : "thank-you.html";
            window.location.href = target;
        }
    } catch (err) {
        // Ignore unrelated cross-origin messages
    }
});
