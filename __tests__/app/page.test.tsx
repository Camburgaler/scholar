import { fireEvent, render, screen } from "@testing-library/react";
import Home from "@/app/page";
import { describe, expect, it } from "vitest";

describe("Home", () => {
    it("renders the header and the four main sections", () => {
        render(<Home />);

        expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
            "SCHOLAR",
        );
        expect(
            screen.getByText(
                "A build optimizer for Dark Souls II: Scholar of the First Sin",
            ),
        ).toBeTruthy();
        expect(screen.getByText("Armor Inventory")).toBeTruthy();
        expect(screen.getByText("Character")).toBeTruthy();
        expect(screen.getByText("Weapon Inventory")).toBeTruthy();
        expect(screen.getByText("Configs")).toBeTruthy();
    });

    it("opens the weapon sorting panel from the weapon inventory", () => {
        render(<Home />);

        const sortingButtons = screen.getAllByRole("button", {
            name: "Sorting configs...",
        });

        fireEvent.click(sortingButtons[sortingButtons.length - 1]);

        expect(
            screen.getByRole("heading", { name: "Weapon Sorting" }),
        ).toBeTruthy();
    });

    it("opens the armor sorting panel from the armor inventory", () => {
        render(<Home />);

        fireEvent.click(
            screen.getAllByRole("button", { name: "Sorting configs..." })[0],
        );

        expect(screen.getByText("Armor Sorting")).toBeTruthy();
    });
});
