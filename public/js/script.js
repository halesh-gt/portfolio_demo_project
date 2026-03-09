function downloadCompanyProfile() {
    alert("Company profile download will start!");
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('contactForm');
    const result = document.getElementById('formResult');

    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            const formData = new FormData(form);
            const object = Object.fromEntries(formData);
            
            // Explicitly ensure the key is in the payload even if the DOM misses it
            object.access_key = "8f11e73a-2e5f-4578-bb73-52c99d93155f"; 
            
            const json = JSON.stringify(object);

            result.innerHTML = "Submitting feedback...";
            result.style.color = "var(--text-light)";

            try {
                // Fire both requests concurrently
                const [web3FormsResponse, localApiResponse] = await Promise.all([
                    fetch('https://api.web3forms.com/submit', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json'
                        },
                        body: json
                    }),
                    fetch('/api/feedback', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: json
                    })
                ]);

                const web3FormsData = await web3FormsResponse.json();
                
                if (web3FormsResponse.status === 200 && localApiResponse.status === 200) {
                    result.innerHTML = "✅ Thank you for your feedback!";
                    result.style.color = "green";
                } else {
                    console.log("Web3Forms:", web3FormsData, "Local API Status:", localApiResponse.status);
                    result.innerHTML = web3FormsData.message || "Partial failure saving feedback.";
                    result.style.color = "orange";
                }
            } catch (error) {
                console.log(error);
                result.innerHTML = "❌ Something went wrong! Please try again later.";
                result.style.color = "red";
            } finally {
                form.reset();
                setTimeout(() => {
                    result.innerHTML = "";
                }, 5000); // Clear message after 5 seconds
            }
        });
    }

    // Dynamic Content Fetcher
    fetch('/api/content', { cache: 'no-store' })
        .then(res => res.json())
        .then(data => {
            document.querySelectorAll('[data-content-key]').forEach(el => {
                const key = el.getAttribute('data-content-key');
                if (data[key]) {
                    el.innerText = data[key];
                }
            });
        })
        .catch(err => console.error("Error loading content:", err));
});
