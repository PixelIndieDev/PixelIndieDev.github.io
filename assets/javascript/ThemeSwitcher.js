window.recallTriggers_themes = function() {
    const content = document.querySelector(".content");
    const themeClassByTrigger = [
        [".Trigger_bg_cyberpunk", "themeCyberpunk"],
        [".Trigger_bg_SGTRM", "themeSGTRM"],
        [".Trigger_bg_sims", "themeSims"]
    ];

    for (const [triggerSelector, themeClass] of themeClassByTrigger) {
        const trigger = document.querySelector(triggerSelector);
        trigger.addEventListener("mouseenter", () => content.classList.add(themeClass));
        trigger.addEventListener("mouseleave", () => content.classList.remove(themeClass));
    }
}
recallTriggers_themes();
