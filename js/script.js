(() => {
    const typingText = document.querySelector(".typing-text");
    const typingCursor = document.querySelector(".typing-cursor");
    const imageCards = [...document.querySelectorAll(".top__image-frame")];
    const selectedWorks = document.querySelector(".selected-works");
    const selectedWorkCards = [...document.querySelectorAll(".selected-work")];
    const selectedWorksLineImages = [...document.querySelectorAll(".selected-works__line img")];
    const approachElements = [...document.querySelectorAll(".approach__reveal")];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const text = typingText?.textContent.trim() || "";
    const imageRiseTime = 1350;
    const imageHoldTime = 1800;

    const wait = (time) => new Promise((resolve) => window.setTimeout(resolve, time));

    const startTyping = async () => {
        if (!typingText || !typingCursor) return;

        if (reducedMotion) {
            typingText.style.clipPath = "none";
            typingCursor.hidden = true;
            return;
        }

        await document.fonts?.ready;

        const measure = document.createElement("canvas").getContext("2d");
        const styles = getComputedStyle(typingText);
        measure.font = `${styles.fontWeight} ${styles.fontSize} ${styles.fontFamily}`;

        const measuredFullWidth = measure.measureText(text).width;
        const renderedFullWidth = typingText.getBoundingClientRect().width;
        const setTypingProgress = (index) => {
            const measuredCurrentWidth = measure.measureText(text.slice(0, index)).width;
            const currentWidth = renderedFullWidth * (measuredCurrentWidth / measuredFullWidth);
            const hiddenWidth = Math.max(0, renderedFullWidth - currentWidth);

            typingText.style.clipPath = index === text.length
                ? "none"
                : `inset(0 ${hiddenWidth}px 0 0)`;
            typingCursor.style.left = `${currentWidth}px`;
        };

        while (true) {
            for (let index = 0; index <= text.length; index += 1) {
                setTypingProgress(index);
                await wait(85);
            }

            await wait(1800);

            for (let index = text.length - 1; index >= 0; index -= 1) {
                setTypingProgress(index);
                await wait(45);
            }

            await wait(500);
        }
    };

    const showCard = (card, index) => {
        card.style.zIndex = index + 1;
        card.classList.remove("is-reset", "is-visible");

        // 初期位置を描画してから、下からの表示を開始する。
        void card.offsetWidth;
        card.classList.add("is-visible");
    };

    const resetCards = () => {
        imageCards.forEach((card) => {
            card.classList.remove("is-visible", "is-leaving");
            card.classList.add("is-reset");
        });
    };

    const playImageSequence = async () => {
        for (const [index, card] of imageCards.entries()) {
            showCard(card, index);
            await wait(imageRiseTime);
        }

        await wait(imageHoldTime);
    };

    const startImageLoop = async () => {
        if (imageCards.length === 0) return;

        if (reducedMotion) {
            imageCards.forEach((card, index) => {
                card.classList.add("is-visible");
                card.style.zIndex = index + 1;
            });
            return;
        }

        while (true) {
            await playImageSequence();
            resetCards();
        }
    };

    const revealSelectedWorks = () => {
        if (!selectedWorks) return;

        let lineReady = reducedMotion;

        const updateLineProgress = () => {
            if (selectedWorksLineImages.length === 0) return;

            if (!selectedWorks.classList.contains("is-visible") || !lineReady) {
                selectedWorksLineImages.forEach((image) => {
                    image.style.clipPath = "inset(0 0 100% 0)";
                });
                return;
            }

            const lineRect = selectedWorksLineImages[0].getBoundingClientRect();
            const scrollDistance = lineRect.height + window.innerHeight;
            const progress = Math.min(
                1,
                Math.max(0, (window.innerHeight - lineRect.top) / scrollDistance),
            );

            selectedWorksLineImages.forEach((image) => {
                image.style.clipPath = `inset(0 0 ${(1 - progress) * 100}% 0)`;
            });
        };

        if (reducedMotion || !("IntersectionObserver" in window)) {
            selectedWorks.classList.add("is-visible");
            selectedWorkCards.forEach((card) => card.classList.add("is-visible"));
            selectedWorksLineImages.forEach((image) => {
                image.style.clipPath = "inset(0 0 0 0)";
            });
            return;
        }

        let animationFrame = 0;
        const requestLineProgress = () => {
            if (animationFrame) return;

            animationFrame = window.requestAnimationFrame(() => {
                animationFrame = 0;
                updateLineProgress();
            });
        };

        updateLineProgress();
        window.addEventListener("scroll", requestLineProgress, { passive: true });
        window.addEventListener("resize", requestLineProgress);

        const selectedWorksObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                entry.target.classList.add("is-visible");

                if (entry.target === selectedWorkCards[0]) {
                    selectedWorks.classList.add("is-visible");
                    window.setTimeout(() => {
                        lineReady = true;
                        requestLineProgress();
                    }, 220);
                }

                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12 });

        selectedWorkCards.forEach((card) => selectedWorksObserver.observe(card));
    };

    const revealApproach = () => {
        if (reducedMotion) {
            approachElements.forEach((element) => element.classList.add("is-visible"));
            return;
        }

        const revealOnScroll = () => {
            if (window.scrollY <= 0) return;

            const revealPoint = window.innerHeight * 0.85;

            approachElements.forEach((element) => {
                if (element.getBoundingClientRect().top < revealPoint) {
                    element.classList.add("is-visible");
                }
            });

            if (approachElements.every((element) => element.classList.contains("is-visible"))) {
                window.removeEventListener("scroll", revealOnScroll);
            }
        };

        window.addEventListener("scroll", revealOnScroll, { passive: true });
    };

    startTyping();
    startImageLoop();
    revealSelectedWorks();
    revealApproach();
})();
