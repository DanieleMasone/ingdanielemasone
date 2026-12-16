import {useId, useLayoutEffect, useRef, useState} from "react";
import clsx from "clsx";
import {ChevronDown, ChevronUp} from "lucide-react";
import {useTranslation} from "react-i18next";
import {interactiveClasses} from "@/styles/commonClasses";

/**
 * Expandable text block for long portfolio descriptions.
 *
 * Limits the visible text to a configurable number of lines and reveals a
 * localized expand/collapse button only when the content overflows. The toggle
 * button is linked to the expandable region with `aria-controls` and preserves
 * a 24 CSS pixel minimum target height. The preview clips only the visual
 * layout. The full read-only description stays in reading order for assistive
 * technology. ResizeObserver measures the unclipped content so reflow from
 * fonts, enlargement and available width updates the preview.
 *
 * @component
 * @module components/ui/expandableText/ExpandableText
 * @param {Object} props - Component props.
 * @param {string} [props.value] - Plain text content to display.
 * @param {React.ReactNode} [props.children] - Read-only semantic prose, headings and lists.
 * @param {number} [props.maxLines=3] - Maximum number of visible lines when collapsed.
 * @param {string} [props.className] - Additional CSS classes for styling.
 * @returns {React.JSX.Element} An expandable text block with a toggle button.
 */
export function ExpandableText({value = "", children, maxLines = 3, className = ""}) {
    const [expanded, setExpanded] = useState(false);
    const [showButton, setShowButton] = useState(false);
    const [contentHeight, setContentHeight] = useState(0);
    const [collapsedHeight, setCollapsedHeight] = useState(0);
    const contentRef = useRef(null);
    const contentId = useId();
    const {t} = useTranslation();
    const hasChildren = children !== undefined && children !== null;

    useLayoutEffect(() => {
        const el = contentRef.current;
        if (!el) return;

        const measure = () => {
            const computedStyle = getComputedStyle(el);
            const parsedLineHeight = parseFloat(computedStyle.lineHeight);
            const fontSize = parseFloat(computedStyle.fontSize);
            const lineHeight = Number.isFinite(parsedLineHeight)
                ? parsedLineHeight
                : (Number.isFinite(fontSize) ? fontSize * 1.5 : 24);
            const maxHeightCollapsed = maxLines * lineHeight;
            const nextContentHeight = el.scrollHeight;
            // scrollHeight rounds to integer pixels while line-height can be fractional.
            const nextShowButton = nextContentHeight > Math.round(maxHeightCollapsed);

            setContentHeight(nextContentHeight);
            setCollapsedHeight(maxHeightCollapsed);
            setShowButton(nextShowButton);
            if (!nextShowButton) setExpanded(false);
        };

        measure();
        if (typeof ResizeObserver === "function") {
            const observer = new ResizeObserver(measure);
            observer.observe(el);
            return () => observer.disconnect();
        }

        window.addEventListener("resize", measure);
        return () => window.removeEventListener("resize", measure);
    }, [children, value, maxLines, className]);

    return (
        <div className="relative">
            <div
                data-testid="expandable-text"
                id={contentId}
                className="overflow-hidden transition-[max-height] duration-500 ease-in-out motion-reduce:transition-none"
                style={showButton ? {maxHeight: expanded ? contentHeight : collapsedHeight} : undefined}
            >
                <div
                    ref={contentRef}
                    className={clsx("flow-root", !hasChildren && "whitespace-pre-wrap text-sm sm:text-base", className)}
                >
                    {hasChildren ? children : <p>{value}</p>}
                </div>
            </div>

            {showButton && (
                <div className="mt-1 flex justify-end">
                    <button
                        type="button"
                        onClick={() => setExpanded(prev => !prev)}
                        aria-expanded={expanded}
                        aria-controls={contentId}
                        className={clsx(
                            "flex min-h-6 items-center gap-1 rounded text-xs text-blue-600 hover:underline dark:text-blue-400",
                            interactiveClasses.focusRing
                        )}
                    >
                        {expanded ? (
                            <>
                                {t("showLess")} <ChevronUp className="w-4 h-4" aria-hidden="true"/>
                            </>
                        ) : (
                            <>
                                {t("showMore")} <ChevronDown className="w-4 h-4" aria-hidden="true"/>
                            </>
                        )}
                    </button>
                </div>
            )}
        </div>
    );
}
