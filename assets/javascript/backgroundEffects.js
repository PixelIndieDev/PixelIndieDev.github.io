window.recallTriggers_backgroundEffects = function() {
        const bindToggle = (triggerSelector, targetSelector, shadowClass) => {
        const trigger = document.querySelector(triggerSelector);
        if (!trigger) return;
        const setState = on => {
            document.querySelectorAll(targetSelector).forEach(a => a.classList.toggle("appearOnScreen", on));
            if (shadowClass) document.querySelector(".piggy")?.classList.toggle(shadowClass, on);
        };
        trigger.addEventListener("mouseenter", () => setState(true));
        trigger.addEventListener("mouseleave", () => setState(false));
    };

    bindToggle(".Trigger_bg_sims", ".sims, .sims-wrapper", "simsShadow");
    bindToggle(".Trigger_bg_SGTRM", ".SGTRM");

    const TriggerCyberpunk = document.querySelector(".Trigger_bg_cyberpunk");
    if (TriggerCyberpunk) {
        TriggerCyberpunk.addEventListener("mouseenter", () => {
            const cyberpunkElements = document.querySelectorAll(".cyberpunk");
            cyberpunkElements.forEach(a => {
                a.classList.add("appearOnScreen");
            });
            document.querySelector(".piggy")?.classList.add("cyberpunkShadow");
        });

        TriggerCyberpunk.addEventListener('mouseleave', () => {
            const cyberpunkElements = document.querySelectorAll(".cyberpunk");
            cyberpunkElements.forEach(a => {
                a.classList.remove("appearOnScreen");
            });
            document.querySelector(".piggy")?.classList.remove("cyberpunkShadow");
        })
    }

    const triggerNature = document.querySelector(".Trigger_bg_nature");
    if (triggerNature) {
        triggerNature.addEventListener("mouseenter", () => {
            const natureElements = document.querySelectorAll(".nature");
            natureElements.forEach(a => {
                a.classList.add("onScreen");
            });
            const natureSky = document.querySelector(".naturebackground");
            natureSky.classList.add("appearOnScreen");
        });

        triggerNature.addEventListener('mouseleave', () => {
            const natureElements = document.querySelectorAll(".nature");
            natureElements.forEach(a => {
                a.classList.remove("onScreen");
            });
            const natureSky = document.querySelector(".naturebackground");
            natureSky.classList.remove("appearOnScreen");
        })
    }

    const TriggerBirthday = document.querySelector(".Trigger_bg_birthday");
    if (TriggerBirthday) {
        TriggerBirthday.addEventListener("mouseenter", () => {
            const birthdayElements = document.querySelectorAll(".birthday");
            birthdayElements.forEach(a => {
                a.classList.add("onScreen");
            });
        });

        TriggerBirthday.addEventListener('mouseleave', () => {
            const birthdayElements = document.querySelectorAll(".birthday");
            birthdayElements.forEach(a => {
                a.classList.remove("onScreen");
            });
        })
    }

    const TriggerPink = document.querySelector(".Trigger_bg_pink");
    if (TriggerPink) {
        TriggerPink.addEventListener("mouseenter", () => {
            const pinkElements = document.querySelectorAll(".pink");
            pinkElements.forEach(a => {
                a.classList.add("appearOnScreen");
            });
        });

        TriggerPink.addEventListener('mouseleave', () => {
            const pinkElements = document.querySelectorAll(".pink");
            pinkElements.forEach(a => {
                a.classList.remove("appearOnScreen");
            });
        })
    }
}
recallTriggers_backgroundEffects();