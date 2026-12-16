import React from "react";
import {fireEvent, render, screen} from "@testing-library/react";
import {vi} from "vitest";
import {DarkModeToggle} from "./DarkModeToggle";

vi.mock("react-i18next", () => ({
    useTranslation: () => ({
        t: (key) => ({
            "theme_toggle.dark_mode": "Dark mode",
        }[key] || key),
    }),
}));

describe("DarkModeToggle component", () => {
    const setPreferredColorScheme = (matches) => {
        Object.defineProperty(window, "matchMedia", {
            writable: true,
            value: vi.fn().mockImplementation((query) => ({
                matches,
                media: query,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            })),
        });
    };

    beforeEach(() => {
        localStorage.clear();
        document.documentElement.classList.remove("dark");
        setPreferredColorScheme(false);
    });

    it("initializes darkMode state from localStorage", () => {
        localStorage.setItem("theme", "dark");
        render(<DarkModeToggle/>);
        const button = screen.getByRole("button");
        expect(button).toHaveAccessibleName("Dark mode");
        expect(button).toHaveAttribute("aria-pressed", "true");
        expect(button).toHaveAttribute("title", "Dark mode");
        expect(document.documentElement).toHaveClass("dark");
    });

    it("initializes light mode if localStorage is not 'dark'", () => {
        localStorage.setItem("theme", "light");
        render(<DarkModeToggle/>);
        const button = screen.getByRole("button");
        expect(button).toHaveAccessibleName("Dark mode");
        expect(button).toHaveAttribute("aria-pressed", "false");
        expect(button).toHaveAttribute("title", "Dark mode");
        expect(document.documentElement).not.toHaveClass("dark");
    });

    it("uses system dark preference when no stored theme exists", () => {
        setPreferredColorScheme(true);

        render(<DarkModeToggle/>);

        const button = screen.getByRole("button");
        expect(button).toHaveAccessibleName("Dark mode");
        expect(button).toHaveAttribute("aria-pressed", "true");
        expect(document.documentElement).toHaveClass("dark");
        expect(localStorage.getItem("theme")).toBeNull();
    });

    it("uses the system preference when reading storage is blocked", () => {
        setPreferredColorScheme(true);
        const getItem = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
            throw new DOMException("Storage unavailable", "SecurityError");
        });

        try {
            render(<DarkModeToggle/>);
            expect(screen.getByRole("button", {name: "Dark mode"})).toHaveAttribute("aria-pressed", "true");
            expect(document.documentElement).toHaveClass("dark");
        } finally {
            getItem.mockRestore();
        }
    });

    it("keeps the stored preference ahead of the system preference", () => {
        setPreferredColorScheme(true);
        localStorage.setItem("theme", "light");

        render(<DarkModeToggle/>);

        const button = screen.getByRole("button");
        expect(button).toHaveAccessibleName("Dark mode");
        expect(button).toHaveAttribute("aria-pressed", "false");
        expect(document.documentElement).not.toHaveClass("dark");
    });

    it("toggles dark mode on button click", () => {
        render(<DarkModeToggle/>);
        const button = screen.getByRole("button");

        expect(document.documentElement).not.toHaveClass("dark");
        expect(button).toHaveAccessibleName("Dark mode");

        fireEvent.click(button);
        expect(document.documentElement).toHaveClass("dark");
        expect(button).toHaveAccessibleName("Dark mode");
        expect(button).toHaveAttribute("aria-pressed", "true");
        expect(localStorage.getItem("theme")).toBe("dark");

        fireEvent.click(button);
        expect(document.documentElement).not.toHaveClass("dark");
        expect(button).toHaveAccessibleName("Dark mode");
        expect(button).toHaveAttribute("aria-pressed", "false");
        expect(localStorage.getItem("theme")).toBe("light");
    });

    it("keeps multiple responsive toggle instances synchronized", () => {
        render(
            <>
                <DarkModeToggle/>
                <DarkModeToggle/>
            </>
        );
        const [desktopToggle, mobileToggle] = screen.getAllByRole("button");

        fireEvent.click(mobileToggle);

        expect(document.documentElement).toHaveClass("dark");
        expect(desktopToggle).toHaveAccessibleName("Dark mode");
        expect(desktopToggle).toHaveAttribute("aria-pressed", "true");
        expect(mobileToggle).toHaveAccessibleName("Dark mode");
        expect(mobileToggle).toHaveAttribute("aria-pressed", "true");

        fireEvent.click(desktopToggle);

        expect(document.documentElement).not.toHaveClass("dark");
        expect(desktopToggle).toHaveAccessibleName("Dark mode");
        expect(mobileToggle).toHaveAccessibleName("Dark mode");
        expect(mobileToggle).toHaveAttribute("aria-pressed", "false");
    });
});
