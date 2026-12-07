import { fireEvent, screen } from "@testing-library/react";
import LeftColumn from "@/lib/components/characterInfo/LeftColumn";
import { Classes, Covenants } from "@/lib/gameData";
import {
    useVirtualAttributes,
    useVirtualAttributesDispatch,
} from "@/lib/reducers/attributes/virtualAttributes";
import { getClassByName } from "@/lib/scripts/class";
import { renderWithProviders } from "@/test/helpers/providers";
import { describe, expect, it } from "vitest";

function LeftColumnProbe() {
    const virtualAttributes = useVirtualAttributes();

    return <p>{`attunement:${virtualAttributes.Attunement}`}</p>;
}

function SetAttunementButton({ value }: { value: number }) {
    const setVirtualAttributes = useVirtualAttributesDispatch();

    return (
        <button
            onClick={() =>
                setVirtualAttributes(new Map([["Attunement", value]]))
            }
        >
            {`attunement-${value}`}
        </button>
    );
}

function getLeftColumnButtons(): HTMLElement[] {
    return screen
        .getAllByRole("button")
        .filter(
            (button) =>
                !button.textContent!.startsWith("attunement-"),
        ) as HTMLElement[];
}

function renderLeftColumn() {
    return renderWithProviders(
        <>
            <SetAttunementButton value={20} />
            <SetAttunementButton value={10} />
            <LeftColumn />
            <LeftColumnProbe />
        </>,
    );
}

function getSpellSelect(): HTMLSelectElement {
    return screen
        .getAllByRole("combobox")
        .find((select) =>
            select.querySelector('option[value="none"]'),
        ) as HTMLSelectElement;
}

function spellsHeadingText(): string {
    return screen.getByText(/Pyromancies/).textContent!;
}

function equipSpell(name: string, times: number) {
    for (let i = 0; i < times; i++) {
        fireEvent.change(getSpellSelect(), { target: { value: name } });
    }
}

describe("LeftColumn", () => {
    it("renders the class, attributes, souls, covenant and spell sections", () => {
        renderLeftColumn();

        expect(screen.getByText("Optimal starting class:")).toBeTruthy();
        expect(screen.getByText("Attribute")).toBeTruthy();
        expect(screen.getByLabelText("Souls to Next Level")).toBeTruthy();
        expect(screen.getByLabelText("Total Soul Cost")).toBeTruthy();
        expect(screen.getByText("Covenant:")).toBeTruthy();
        expect(getSpellSelect()).toBeTruthy();
    });

    it("locks the starting class and selects it manually", () => {
        renderLeftColumn();

        const lockButton = getLeftColumnButtons()[0];

        fireEvent.click(lockButton);

        expect(screen.getByText("Selected starting class:")).toBeTruthy();

        const classSelect = screen.getAllByRole("combobox").find((select) =>
            Array.from(select.options).some((option) =>
                Classes.some((c) => c.Name === option.value),
            ),
        ) as HTMLSelectElement;

        fireEvent.change(classSelect, { target: { value: "Warrior" } });

        expect(screen.getByText(/attunement:/).textContent).toBe(
            `attunement:${getClassByName("Warrior")!.Attributes.Attunement}`,
        );

        fireEvent.click(getLeftColumnButtons()[0]);

        expect(screen.getByText("Optimal starting class:")).toBeTruthy();
    });

    it("updates the desired attribute, final attribute and virtual attribute", () => {
        const { container } = renderLeftColumn();

        const firstRow = container.querySelectorAll("tbody tr")[0];
        const inputs = firstRow.querySelectorAll("input");

        expect(inputs[1].value).toBe("0");

        fireEvent.change(inputs[1], { target: { value: "50" } });

        expect(inputs[1].value).toBe("50");
        expect(inputs[2].value).toBe("50");
        expect(inputs[3].value).toBe("50");
    });

    it("bolds the attribute row while it is hovered", () => {
        const { container } = renderLeftColumn();

        const firstRow = container.querySelectorAll("tbody tr")[0] as HTMLElement;

        expect(firstRow.style.fontWeight).toBe("normal");

        fireEvent.mouseOver(firstRow);

        expect(firstRow.style.fontWeight).toBe("bold");

        fireEvent.mouseOut(firstRow);

        expect(firstRow.style.fontWeight).toBe("normal");
    });

    it("changes the covenant", () => {
        renderLeftColumn();

        const covenantSelect = screen.getByLabelText(
            "Covenant:",
        ) as HTMLSelectElement;

        expect(covenantSelect.value).toBe(Covenants[0]);

        fireEvent.change(covenantSelect, {
            target: { value: Covenants[1] },
        });

        expect(covenantSelect.value).toBe(Covenants[1]);
    });

    it("equips spells up to the available slots and removes them", () => {
        renderLeftColumn();

        expect(spellsHeadingText()).toContain("(0/0)");

        fireEvent.click(screen.getByText("attunement-20"));

        expect(spellsHeadingText()).toContain("(0/4)");

        equipSpell("Fireball", 2);

        expect(spellsHeadingText()).toContain("(2/4)");

        const trashButtons = getLeftColumnButtons().slice(1);

        expect(trashButtons.length).toBe(2);

        fireEvent.click(trashButtons[1]);

        expect(spellsHeadingText()).toContain("(1/4)");

        fireEvent.click(getLeftColumnButtons().slice(1)[0]);

        expect(spellsHeadingText()).toContain("(0/4)");
    });

    it("drops equipped spells that no longer fit their slots", () => {
        renderLeftColumn();

        fireEvent.click(screen.getByText("attunement-20"));

        equipSpell("Fireball", 3);

        expect(spellsHeadingText()).toContain("(3/4)");

        fireEvent.click(screen.getByText("attunement-10"));

        expect(spellsHeadingText()).toContain("(1/1)");
    });

    it("does not equip a spell that exceeds the remaining slots", () => {
        renderLeftColumn();

        fireEvent.click(screen.getByText("attunement-20"));

        equipSpell("Fireball", 4);

        expect(spellsHeadingText()).toContain("(4/4)");

        equipSpell("Fireball", 1);

        expect(spellsHeadingText()).toContain("(4/4)");
    });
});
