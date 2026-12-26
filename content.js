
(() => {
    // Prevent duplicate initialization
    if (window.youtubeSpeedControllerLoaded) return;
    window.youtubeSpeedControllerLoaded = true;

    let currentVideo = null;
    let currentSpeed = 1;

    // Create the controller
    const panel = document.createElement("div");
    panel.id = "yt-speed-controller";

    panel.innerHTML = `
        <div class="yt-speed-header">
            <span class="yt-speed-title">SPEED CONTROL</span>
            <button id="yt-speed-close" title="Hide controller">×</button>
        </div>

        <div class="yt-speed-value">
            <span id="yt-speed-number">1.00</span>
            <span class="yt-speed-x">×</span>
        </div>

        <input
            type="range"
            id="yt-speed-slider"
            min="0.25"
            max="4"
            step="0.05"
            value="1"
        >

        <div class="yt-speed-limits">
            <span>0.25×</span>
            <span>4.00×</span>
        </div>

        <div class="yt-speed-presets">
            <button data-speed="1">1×</button>
            <button data-speed="1.5">1.5×</button>
            <button data-speed="2">2×</button>
            <button data-speed="2.5">2.5×</button>
            <button data-speed="3">3×</button>
        </div>

        <div class="yt-speed-footer">
            <span id="yt-speed-status">Waiting for video...</span>
            <button id="yt-speed-reset">RESET</button>
        </div>
    `;

    document.documentElement.appendChild(panel);

    const slider = panel.querySelector("#yt-speed-slider");
    const speedNumber = panel.querySelector("#yt-speed-number");
    const status = panel.querySelector("#yt-speed-status");
    const presetButtons = panel.querySelectorAll("[data-speed]");

    // Apply a playback speed
    function setSpeed(speed) {
        currentSpeed = Math.min(4, Math.max(0.25, Number(speed)));

        slider.value = currentSpeed;
        speedNumber.textContent = currentSpeed.toFixed(2);

        if (currentVideo) {
            currentVideo.playbackRate = currentSpeed;
        }

        presetButtons.forEach(button => {
            button.classList.toggle(
                "active",
                Number(button.dataset.speed) === currentSpeed
            );
        });
    }

    // Find and connect to YouTube's video
    function detectVideo() {
        const video = document.querySelector("video");

        if (!video) {
            currentVideo = null;
            status.textContent = "Waiting for video...";
            return;
        }

        if (video === currentVideo) return;

        if (currentVideo) {
            currentVideo.removeEventListener("ratechange", syncSpeed);
        }

        currentVideo = video;

        currentVideo.addEventListener("ratechange", syncSpeed);

        currentVideo.playbackRate = currentSpeed;

        status.textContent = "Video detected";
        syncSpeed();
    }

    // Sync the controller if speed changes elsewhere
    function syncSpeed() {
        if (!currentVideo) return;

        currentSpeed = currentVideo.playbackRate;

        slider.value = currentSpeed;
        speedNumber.textContent = currentSpeed.toFixed(2);

        presetButtons.forEach(button => {
            button.classList.toggle(
                "active",
                Number(button.dataset.speed) === currentSpeed
            );
        });
    }

    // Slider interaction
    slider.addEventListener("input", () => {
        setSpeed(slider.value);
    });

    // Preset buttons
    presetButtons.forEach(button => {
        button.addEventListener("click", () => {
            setSpeed(button.dataset.speed);
        });
    });

    // Reset speed
    panel.querySelector("#yt-speed-reset").addEventListener("click", () => {
        setSpeed(1);
    });

    // Hide controller
    panel.querySelector("#yt-speed-close").addEventListener("click", () => {
        panel.classList.toggle("hidden");

        if (panel.classList.contains("hidden")) {
            showButton.style.display = "block";
        }
    });

    // Floating reopen button
    const showButton = document.createElement("button");
    showButton.id = "yt-speed-show";
    showButton.textContent = "2×";
    showButton.title = "Open speed controller";

    showButton.addEventListener("click", () => {
        panel.classList.remove("hidden");
        showButton.style.display = "none";
    });

    document.documentElement.appendChild(showButton);
    showButton.style.display = "none";

    // Detect video changes on YouTube
    const observer = new MutationObserver(() => {
        detectVideo();
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });

    // YouTube uses SPA navigation
    document.addEventListener("yt-navigate-finish", detectVideo);
    document.addEventListener("yt-page-data-updated", detectVideo);

    // Initial detection
    detectVideo();
})();
