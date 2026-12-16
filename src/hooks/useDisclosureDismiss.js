import {useEffect} from "react";

/**
 * Dismisses a header disclosure on pointer or focus departure. Escape bubbles
 * from the focused control so the innermost open disclosure handles it first.
 *
 * @param {boolean} open - Whether the disclosure is open.
 * @param {function(boolean): void} setOpen - Disclosure state setter.
 * @param {React.RefObject<HTMLElement>} surfaceRef - Container including the trigger.
 * @param {React.RefObject<HTMLButtonElement>} triggerRef - Button to focus on Escape.
 * @returns {object} Focus and keyboard handlers for the disclosure container.
 */
export function useDisclosureDismiss(open, setOpen, surfaceRef, triggerRef) {
    useEffect(() => {
        if (!open) return;

        const handlePointerDown = (event) => {
            if (!surfaceRef.current?.contains(event.target)) setOpen(false);
        };

        document.addEventListener("pointerdown", handlePointerDown);
        return () => document.removeEventListener("pointerdown", handlePointerDown);
    }, [open, setOpen, surfaceRef]);

    return {
        onBlur(event) {
            if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
                setOpen(false);
            }
        },
        onKeyDown(event) {
            if (!open || event.key !== "Escape" || event.defaultPrevented) return;

            event.preventDefault();
            event.stopPropagation();
            triggerRef.current?.focus();
            setOpen(false);
        }
    };
}
