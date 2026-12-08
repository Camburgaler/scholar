import { fireEvent, screen } from "@testing-library/react";
import CharacterInfo from "@/lib/components/CharacterInfo";
import { renderWithProviders } from "@/test/helpers/providers";
import { describe, expect, it } from "vitest";

function getAttributeRow(attribute: string): HTMLTableRowElement {
    return screen.getByText(`${attribute}:`).closest("tr")!;
}

function getRowInputs(row: HTMLTableRowElement): HTMLInputElement[] {
    return Array.from(row.querySelectorAll("input"));
}

describe("CharacterInfo", () => {
    it("renders the header, attribute table, and souls fields", () => {
        renderWithProviders(<CharacterInfo />);

        expect(
            screen.getByRole("heading", { name: "Character" }),
        ).toBeTruthy();
        expect(screen.getByText("Optimal starting class:")).toBeTruthy();

        ["Vigor", "Endurance", "Vitality", "Attunement"].forEach(
            (attribute) => {
                expect(screen.getByText(`${attribute}:`)).toBeTruthy();
            },
        );

        expect(screen.getByText("Attribute")).toBeTruthy();
        expect(screen.getByText("Base")).toBeTruthy();
        expect(screen.getByText("Desired")).toBeTruthy();
        expect(screen.getByText("Final")).toBeTruthy();
        expect(screen.getByText("Virtual")).toBeTruthy();

        expect(screen.getByText("Soul Level:")).toBeTruthy();
        expect(screen.getByText("Covenant:")).toBeTruthy();
        expect(screen.getByLabelText("Souls to Next Level")).toBeTruthy();
        expect(screen.getByLabelText("Total Soul Cost")).toBeTruthy();
    });

    it("updates the desired attribute and derives final and virtual values", () => {
        renderWithProviders(<CharacterInfo />);

        const row = getAttributeRow("Vigor");
        const desiredInput = getRowInputs(row)[1];

        fireEvent.change(desiredInput, { target: { value: "30" } });

        expect(desiredInput.value).toBe("30");
        expect(getRowInputs(getAttributeRow("Vigor"))[2].value).toBe("30");
        expect(getRowInputs(getAttributeRow("Vigor"))[3].value).toBe("30");
    });

    it("clamps the desired attribute to 99", () => {
        renderWithProviders(<CharacterInfo />);

        const desiredInput = getRowInputs(getAttributeRow("Vigor"))[1];

        fireEvent.change(desiredInput, { target: { value: "150" } });

        expect(desiredInput.value).toBe("99");
    });

    it("treats an empty desired attribute as zero", () => {
        renderWithProviders(<CharacterInfo />);

        const desiredInput = getRowInputs(getAttributeRow("Vigor"))[1];

        fireEvent.change(desiredInput, { target: { value: "" } });

        expect(desiredInput.value).toBe("0");
    });

    it("locks the starting class and reveals the class select", () => {
        const { container } = renderWithProviders(<CharacterInfo />);

        expect(screen.getByText("Optimal starting class:")).toBeTruthy();
        expect(container.querySelector("input#starting-class")).toBeTruthy();

        fireEvent.click(container.querySelector("button")!);

        expect(screen.getByText("Selected starting class:")).toBeTruthy();
        expect(container.querySelector("input#starting-class")).toBeNull();
        expect(
            container.querySelectorAll("select").length,
        ).toBeGreaterThan(1);
    });

    it("changes the covenant", () => {
        renderWithProviders(<CharacterInfo />);

        const covenantSelect = screen.getByLabelText("Covenant:") as HTMLSelectElement;

        fireEvent.change(covenantSelect, {
            target: { value: "Way of Blue" },
        });

        expect(covenantSelect.value).toBe("Way of Blue");
    });

    it("equips a spell when attunement slots are available", () => {
        renderWithProviders(<CharacterInfo />);

        const attunementInput = getRowInputs(
            getAttributeRow("Attunement"),
        )[1];

        fireEvent.change(attunementInput, { target: { value: "30" } });

        const spellSelect = screen
            .getAllByRole("combobox")
            .find((select) =>
                Array.from((select as HTMLSelectElement).options).some(
                    (option) => option.value === "none",
                ),
            ) as HTMLSelectElement;

        const spellOption = Array.from(spellSelect.options).find(
            (option) => option.value !== "none",
        )!;

        fireEvent.change(spellSelect, {
            target: { value: spellOption.value },
        });

        const spellTexts = Array.from(
            document.querySelectorAll("input[type='text']"),
        )
            .map((input) => (input as HTMLInputElement).value)
            .filter((value) => value.includes(" x "));

        expect(spellTexts.length).toBeGreaterThan(0);
    });

    it("removes an equipped spell with the trash button", () => {
        renderWithProviders(<CharacterInfo />);

        const attunementInput = getRowInputs(
            getAttributeRow("Attunement"),
        )[1];

        fireEvent.change(attunementInput, { target: { value: "30" } });

        const spellSelect = screen
            .getAllByRole("combobox")
            .find((select) =>
                Array.from((select as HTMLSelectElement).options).some(
                    (option) => option.value === "none",
                ),
            ) as HTMLSelectElement;

        const spellOption = Array.from(spellSelect.options).find(
            (option) => option.value !== "none",
        )!;

        fireEvent.change(spellSelect, {
            target: { value: spellOption.value },
        });

        const spellInput = Array.from(
            document.querySelectorAll("input[type='text']"),
        ).find(
            (input) => (input as HTMLInputElement).value.includes(" x "),
        )!;

        fireEvent.click(
            spellInput.closest("div")!.querySelector("button")!,
        );

        expect(
            Array.from(document.querySelectorAll("input[type='text']"))
                .map((input) => (input as HTMLInputElement).value)
                .filter((value) => value.includes(" x ")).length,
        ).toBe(0);
    });

    it("bolds the attribute row and spells header on mouse over", () => {
        renderWithProviders(<CharacterInfo />);

        const row = getAttributeRow("Vigor");

        expect(row.style.fontWeight).toBe("normal");

        fireEvent.mouseOver(row);

        expect(row.style.fontWeight).toBe("bold");

        fireEvent.mouseOut(row);

        expect(row.style.fontWeight).toBe("normal");
    });

    it("toggles the two-handing checkbox", () => {
        renderWithProviders(<CharacterInfo />);

        const checkbox = screen.getByLabelText(
            "Two-Handed",
        ) as HTMLInputElement;

        expect(checkbox.checked).toBe(false);

        fireEvent.click(checkbox);

        expect(checkbox.checked).toBe(true);
    });

    it("renders the armor, weapon, and ring equipment sections", () => {
        renderWithProviders(<CharacterInfo />);

        ["Helmet", "Chestpiece", "Gauntlets", "Leggings"].forEach((label) => {
            expect(screen.getByText(`${label}:`)).toBeTruthy();
        });

        expect(screen.getByText("Left Hand")).toBeTruthy();
        expect(screen.getByText("Right Hand")).toBeTruthy();
        expect(screen.getByText("Rings")).toBeTruthy();
    });
});
