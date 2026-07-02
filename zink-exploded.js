document.addEventListener("DOMContentLoaded", () => {
    const section = document.getElementById("products");
    if (!section) return;

    const layers = {
        protectora: section.querySelector(".zink-layer--protectora"),
        yellow: section.querySelector(".zink-layer--yellow"),
        magenta: section.querySelector(".zink-layer--magenta"),
        cian: section.querySelector(".zink-layer--cian"),
        autoadhesiva: section.querySelector(".zink-layer--autoadhesiva")
    };

    if (!layers.protectora) return;

    let currentProgress = 0;
    let targetProgress = 0;
    let isAnimating = false;

    // Easing function: easeOutCubic
    function easeOutCubic(x) {
        return 1 - Math.pow(1 - x, 3);
    }

    // Linear interpolation (lerp) for smooth 60 FPS update
    function lerp(start, end, factor) {
        return start + (end - start) * factor;
    }

    function getStartOffsets() {
        const isMobile = window.innerWidth < 992;
        if (isMobile) {
            return {
                protectora: -180,
                yellow: -90,
                magenta: 0,
                cian: 90,
                autoadhesiva: 180
            };
        } else {
            return {
                protectora: -400,
                yellow: -200,
                magenta: 0,
                cian: 200,
                autoadhesiva: 400
            };
        }
    }

    function updateAnimation() {
        // Smoothly interpolate currentProgress towards targetProgress
        currentProgress = lerp(currentProgress, targetProgress, 0.08);

        // Check if we are close enough to target to stop animation loop until next scroll
        if (Math.abs(targetProgress - currentProgress) < 0.0001) {
            currentProgress = targetProgress;
            isAnimating = false;
        } else {
            isAnimating = true;
            requestAnimationFrame(updateAnimation);
        }

        // Apply easeOutCubic to the smoothed progress
        const easedProgress = easeOutCubic(currentProgress);
        const offsets = getStartOffsets();

        // Update transforms for each layer using translate3d
        for (const [key, layer] of Object.entries(layers)) {
            if (layer) {
                const startY = offsets[key];
                // As progress goes from 0 to 1, currentY goes from startY to 0
                const currentY = startY * (1 - easedProgress);
                layer.style.transform = `translate3d(0px, ${currentY}px, 0px)`;
            }
        }
    }

    function onScroll() {
        const rect = section.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        const sectionHeight = rect.height;
        
        // The section is sticky. It starts pinning when rect.top <= 0.
        // It remains pinned for (sectionHeight - windowHeight) pixels.
        const scrollRange = sectionHeight - windowHeight;
        
        let progress = 0;
        if (scrollRange > 0) {
            progress = (-rect.top) / scrollRange;
            progress = Math.max(0, Math.min(1, progress));
        }

        targetProgress = progress;

        if (!isAnimating) {
            isAnimating = true;
            requestAnimationFrame(updateAnimation);
        }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    
    // Initial call to set initial positions
    onScroll();
});
