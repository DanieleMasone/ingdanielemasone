import {render, screen} from "@testing-library/react";
import {describe, test, expect} from "vitest";
import {ButtonLink} from "./ButtonLink";
import {interactiveClasses} from "@/styles/commonClasses";

describe("ButtonLink", () => {
    test("renders anchor element with correct href", () => {
        render(<ButtonLink href="https://example.com" color="green">Click me</ButtonLink>);

        const link = screen.getByRole("link", {name: /click me/i});
        expect(link).toBeInTheDocument();
        expect(link).toHaveAttribute("href", "https://example.com");
        expect(link).toHaveClass(interactiveClasses.linkButtonGreen);
    });

    test("opens link in new tab with noopener noreferrer", () => {
        render(<ButtonLink href="https://example.com" color="blue">Go</ButtonLink>);

        const link = screen.getByRole("link", {name: /go/i});
        expect(link).toHaveAttribute("target", "_blank");
        expect(link).toHaveAttribute("rel", "noopener noreferrer");
        expect(link).toHaveClass(interactiveClasses.linkButtonBlue);
    });

    test("qualifies sponsored links while preserving new-tab security", () => {
        render(<ButtonLink href="https://example.com" color="blue" sponsored>Referral</ButtonLink>);

        const link = screen.getByRole("link", {name: "Referral"});
        expect(link).toHaveAttribute("target", "_blank");
        expect(link).toHaveAttribute("rel", "noopener noreferrer sponsored");
    });

    test("applies correct base classes", () => {
        render(<ButtonLink href="#" color="green">Button</ButtonLink>);

        const link = screen.getByRole("link", {name: /button/i});
        expect(link.className).toMatch(/flex-1/);
        expect(link.className).toMatch(/rounded-lg/);
        expect(link.className).toMatch(/px-6/);
    });

    test("renders children content correctly", () => {
        render(<ButtonLink href="#" color="green"><span>Inner</span></ButtonLink>);

        const child = screen.getByText(/inner/i);
        expect(child).toBeInTheDocument();
    });

    test.each(["red", "toString", undefined])("uses blue for color %s when no supported variant is selected", (color) => {
        render(<ButtonLink href="#" color={color}>Fallback</ButtonLink>);
        expect(screen.getByRole("link", {name: "Fallback"})).toHaveClass(interactiveClasses.linkButtonBlue);
    });
});
