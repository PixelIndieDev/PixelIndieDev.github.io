window.recallTriggers_themes = function() {
    const content = document.querySelector(".content");
    const menuTexts = content.querySelectorAll(".themedMenu h1, .themedMenu li, .themedMenu a");
    const themeClassByTrigger = [
        [".Trigger_bg_cyberpunk", "themeCyberpunk"],
        [".Trigger_bg_SGTRM", "themeSGTRM"],
        [".Trigger_bg_sims", "themeSims"]
    ];
    let textShiftsByTheme = new Map();
    measureThemeTextShifts(content, themeClassByTrigger.map(([, themeClass]) => themeClass)).then(shifts => {
        textShiftsByTheme = shifts;
    });

    for (const [triggerSelector, themeClass] of themeClassByTrigger) {
        const trigger = document.querySelector(triggerSelector);
        trigger.addEventListener("mouseenter", () => {
            content.classList.add(themeClass);
            applyTextShifts(menuTexts, textShiftsByTheme.get(themeClass));
        });
        trigger.addEventListener("mouseleave", () => {
            content.classList.remove(themeClass);
            applyTextShifts(menuTexts, undefined);
        });
    }
}

function applyTextShifts(menuTexts, shifts) {
    menuTexts.forEach((element, index) => {
        const shiftedText = element.querySelector("span") ?? element;
        shiftedText.style.letterSpacing = shifts ? shifts[index].letterSpacing : "";
        shiftedText.style.top = shifts ? shifts[index].top : "";
    });
}

async function measureThemeTextShifts(content, themeClasses) {
    const menu = content.querySelector(".themedMenu");
    const copies = ["", ...themeClasses].map(themeClass => {
        const wrapper = document.createElement("div");
        wrapper.className = themeClass;
        wrapper.style.cssText = "position: absolute; visibility: hidden; pointer-events: none";
        wrapper.append(menu.cloneNode(true));
        const texts = [...wrapper.querySelectorAll("h1, li, a")].map(element => {
            const textHolder = element.querySelector("span") ?? element;
            const baselineProbe = document.createElement("span");
            baselineProbe.style.cssText = "display: inline-block; vertical-align: baseline";
            textHolder.prepend(baselineProbe);
            return { element, textHolder, baselineProbe };
        });
        return { wrapper, texts };
    });
    content.parentElement.append(...copies.map(copy => copy.wrapper));
    void content.parentElement.offsetWidth;
    await document.fonts.ready;

    const [defaultMetrics, ...themeMetrics] = copies.map(copy => copy.texts.map(({ element, textHolder, baselineProbe }) => {
        const range = document.createRange();
        range.selectNodeContents(textHolder);
        let width = 0;
        for (const rect of range.getClientRects()) width += rect.width;
        return {
            width,
            baseline: baselineProbe.getBoundingClientRect().top - element.getBoundingClientRect().top,
            characterCount: textHolder.textContent.trim().length,
            fontSize: parseFloat(getComputedStyle(textHolder).fontSize)
        };
    }));
    copies.forEach(copy => copy.wrapper.remove());

    const shiftsByTheme = new Map();
    themeClasses.forEach((themeClass, themeIndex) => {
        shiftsByTheme.set(themeClass, themeMetrics[themeIndex].map((metrics, index) => ({
            letterSpacing: `${(defaultMetrics[index].width - metrics.width) / metrics.characterCount / metrics.fontSize}em`,
            top: `${(defaultMetrics[index].baseline - metrics.baseline) / metrics.fontSize}em`
        })));
    });
    return shiftsByTheme;
}
recallTriggers_themes();
