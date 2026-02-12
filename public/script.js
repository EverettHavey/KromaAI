let pastedImageBase64 = null;

document.addEventListener('DOMContentLoaded', () => {
    const inputEl = document.getElementById('user-input');
    const statusEl = document.getElementById('status');
    const textOut = document.getElementById('output-text');
    const imgOut = document.getElementById('output-image');
    const preview = document.getElementById('pasted-preview');

    // Handle Image Paste (Ctrl+V)
    window.addEventListener('paste', e => {
        const item = e.clipboardData.items[0];
        if (item?.type.includes("image")) {
            const reader = new FileReader();
            reader.onload = (evt) => {
                pastedImageBase64 = evt.target.result.split(',')[1];
                preview.src = evt.target.result;
                preview.style.display = 'block';
            };
            reader.readAsDataURL(item.getAsFile());
        }
    });

    // Main AI Trigger function
    window.runAI = async (type) => {
        const prompt = inputEl.value || "Describe this image";
        statusEl.innerText = "Kroma is thinking...";
        textOut.innerText = "";
        imgOut.innerHTML = "";

        try {
            const endpoint = type === 'chat' ? '/api/analyze' : '/api/generate';
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt, imageBase64: pastedImageBase64 })
            });

            const data = await res.json();
            statusEl.innerText = "";

            if (type === 'chat') {
                textOut.innerText = data.text;
            } else {
                imgOut.innerHTML = `<img src="data:image/png;base64,${data.image}" style="width:100%">`;
            }
        } catch (err) {
            statusEl.innerText = "Error: " + err.message;
        }
    };
});