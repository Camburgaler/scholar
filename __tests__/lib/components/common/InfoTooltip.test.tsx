import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Tooltip } from "radix-ui";
import InfoTooltip from "@/lib/components/common/InfoTooltip";

function renderTooltip(ui: React.ReactElement) {
    return render(<Tooltip.Provider>{ui}</Tooltip.Provider>);
}

describe("InfoTooltip", () => {
    it("renders its children as the trigger", () => {
        renderTooltip(
            <InfoTooltip content="Some explanation">
                <button>Trigger</button>
            </InfoTooltip>,
        );

        expect(screen.getByRole("button", { name: "Trigger" })).toBeTruthy();
    });

    it("does not render the content until the trigger is focused", () => {
        renderTooltip(
            <InfoTooltip content="Some explanation">
                <button>Trigger</button>
            </InfoTooltip>,
        );

        expect(screen.queryByText("Some explanation")).toBeNull();

        fireEvent.focus(screen.getByRole("button", { name: "Trigger" }));

        expect(screen.getByText("Some explanation")).toBeTruthy();
    });

    it("renders arbitrary React nodes as content", () => {
        renderTooltip(
            <InfoTooltip content={<b>Bold content</b>}>
                <button>Trigger</button>
            </InfoTooltip>,
        );

        fireEvent.focus(screen.getByRole("button", { name: "Trigger" }));

        expect(screen.getByText("Bold content")).toBeTruthy();
    });
});
