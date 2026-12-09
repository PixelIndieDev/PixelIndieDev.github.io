window.recallTriggers_backgroundEffects = function() {
    const bindToggle = (triggerSelector, targetSelector, stateClass, shadowClass) => {
        const trigger = document.querySelector(triggerSelector);
        if (!trigger) return;
        const setState = on => {
            document.querySelectorAll(targetSelector).forEach(a => a.classList.toggle(stateClass, on));

            if (shadowClass) document.querySelector(".piggy").classList.toggle(shadowClass, on);
        };
        trigger.addEventListener("mouseenter", () => setState(true));
        trigger.addEventListener("mouseleave", () => setState(false));
    };

    bindToggle(".Trigger_bg_sims", ".sims, .sims-wrapper", "appearOnScreen", "simsShadow");
    bindToggle(".Trigger_bg_SGTRM", ".SGTRM", "appearOnScreen");

    const SGTRMTrigger = document.querySelector(".Trigger_bg_SGTRM");
    if (SGTRMTrigger) {
        let SGTRMFadeTimer = null;
        SGTRMTrigger.addEventListener("mouseleave", () => {
            const piggy = document.querySelector(".piggy");
            piggy.classList.add("SGTRMFading");
            clearTimeout(SGTRMFadeTimer);
            SGTRMFadeTimer = setTimeout(() => piggy.classList.remove("SGTRMFading"), 400);
        });
    }

    bindToggle(".Trigger_bg_cyberpunk", ".cyberpunk", "appearOnScreen", "cyberpunkShadow");
    bindToggle(".Trigger_bg_nature", ".nature", "onScreen");
    bindToggle(".Trigger_bg_nature", ".naturebackground", "appearOnScreen");
    bindToggle(".Trigger_bg_birthday", ".birthday", "onScreen");
    bindToggle(".Trigger_bg_pink", ".pink", "appearOnScreen");
}
recallTriggers_backgroundEffects();
