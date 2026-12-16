import React, {useId, useRef, useState} from "react";
import {useTranslation} from "react-i18next";
import {Check, ChevronDown, Languages} from "lucide-react";
import clsx from "clsx";
import {supportedLanguageMap, supportedLanguages} from "@/config/languages";
import {interactiveClasses, layoutClasses} from "@/styles/commonClasses";
import {useDisclosureDismiss} from "@/hooks/useDisclosureDismiss";

/**
 * Language selector for the portfolio.
 *
 * Includes the visible language code in the trigger's accessible name for
 * voice control. Opens an accessible group of native language
 * names, marks the current choice with `aria-pressed`, closes on outside click
 * or when focus leaves. Escape and selection from a focused option return
 * focus to the trigger. Choices persist through the shared i18next instance.
 * Native names carry their own language tag and require no remote assets.
 *
 * @component
 * @module components/ui/languageSwitcher/LanguageSwitcher
 * @returns {JSX.Element} Language dropdown control.
 */
export function LanguageSwitcher() {
    const {i18n, t} = useTranslation();
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);
    const triggerRef = useRef(null);
    const menuId = useId();
    const dismiss = useDisclosureDismiss(open, setOpen, dropdownRef, triggerRef);

    const normalizedLanguage = i18n.language?.split("-")[0] ?? "en";
    const currentLang = Object.hasOwn(supportedLanguageMap, normalizedLanguage)
        ? normalizedLanguage
        : "en";
    const currentLanguageLabel = supportedLanguageMap[currentLang].nativeLabel;
    const currentLanguageCode = currentLang.toUpperCase();
    const selectLanguageLabel = t("language_switcher.select_language");
    const optionsLabel = t("language_switcher.options_label");
    const currentLanguageText = t("language_switcher.current_language");

    const toggleDropdown = () => setOpen(prev => !prev);
    const handleChange = (event, lang) => {
        if (document.activeElement === event.currentTarget) triggerRef.current?.focus();
        setOpen(false);
        if (lang !== currentLang) i18n.changeLanguage(lang).catch(console.error);
    };

    return (
        <div ref={dropdownRef} {...dismiss} className="relative z-20 inline-block min-w-0 max-w-full text-left">
            <button
                ref={triggerRef}
                onClick={toggleDropdown}
                aria-expanded={open}
                aria-controls={menuId}
                aria-label={`${currentLanguageCode}. ${selectLanguageLabel}: ${currentLanguageLabel}`}
                className={clsx(
                    interactiveClasses.toolbarButton,
                    "min-w-24 max-w-full justify-between gap-2 px-3 py-2",
                    interactiveClasses.focusRing
                )}
                type="button"
            >
                <Languages className="h-5 w-5" aria-hidden="true"/>
                <span>{currentLanguageCode}</span>
                <ChevronDown
                    aria-hidden="true"
                    className={`h-4 w-4 text-gray-500 transition-transform dark:text-gray-300 ${open ? "rotate-180" : "rotate-0"}`}
                />
            </button>

            {open && (
                <div
                    className={clsx(
                        interactiveClasses.dropdownPanel,
                        "flex min-w-0 max-w-full flex-col divide-y divide-gray-200 dark:divide-gray-700 max-md:static md:max-h-[max(4rem,calc(100dvh-6rem))] md:w-max md:min-w-48 md:max-w-none md:overflow-y-auto"
                    )}
                    role="group"
                    id={menuId}
                    aria-label={optionsLabel}
                >
                    {supportedLanguages.map(({code, nativeLabel}) => {
                        const isActive = code === currentLang;

                        return (
                            <button
                                key={code}
                                onClick={(event) => handleChange(event, code)}
                                className={clsx(
                                    interactiveClasses.dropdownOption,
                                    interactiveClasses.focusRingInset,
                                    isActive && interactiveClasses.dropdownOptionActive
                                )}
                                aria-pressed={isActive}
                                type="button"
                            >
                                <span
                                    className={`mr-3 inline-block h-6 w-1 rounded-r-md ${isActive ? "bg-blue-600 dark:bg-blue-400" : "bg-transparent"}`}
                                    aria-hidden="true"
                                />
                                <span
                                    aria-hidden="true"
                                    className="mr-3 w-6 text-xs font-semibold uppercase text-gray-600 dark:text-gray-300"
                                >
                                    {code}
                                </span>
                                <span lang={code} className="min-w-0 flex-1 break-words text-left">{nativeLabel}</span>
                                {isActive && (
                                    <>
                                        <Check className="h-4 w-4 shrink-0" aria-hidden="true"/>
                                        <span className={layoutClasses.screenReaderOnly}>{currentLanguageText}</span>
                                    </>
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
