import { Tooltip } from "radix-ui";
import { ReactElement, ReactNode } from "react";
import { render } from "@testing-library/react";
import { FocusedAttributeProvider } from "@/lib/reducers/attributes/focusedAttribute";
import { TwoHandingProvider } from "@/lib/reducers/attributes/twoHanding";
import { VirtualAttributesProvider } from "@/lib/reducers/attributes/virtualAttributes";
import { SortingConfigProvider } from "@/lib/reducers/configs/sortingConfig";
import { WeaponSortingProvider } from "@/lib/reducers/configs/weaponSorting";
import { WikiTargetProvider } from "@/lib/reducers/configs/wikiTarget";
import { EquippedArmorSetProvider } from "@/lib/reducers/equipment/equippedArmorSet";
import { EquippedRingsProvider } from "@/lib/reducers/equipment/equippedRings";
import { EquippedWeaponsProvider } from "@/lib/reducers/equipment/equippedWeapons";
import { WeaponInventoryProvider } from "@/lib/reducers/equipment/weaponInventory";

/**
 * Wraps children in every context provider the application uses, mirroring
 * the provider nesting in app/page.tsx.
 */
export function TestProviders({ children }: { children: ReactNode }) {
    return (
        <WeaponInventoryProvider>
            <Tooltip.Provider delayDuration={0}>
                <WeaponSortingProvider>
                    <WikiTargetProvider>
                        <SortingConfigProvider>
                            <TwoHandingProvider>
                                <FocusedAttributeProvider>
                                    <EquippedWeaponsProvider>
                                        <EquippedArmorSetProvider>
                                            <EquippedRingsProvider>
                                                <VirtualAttributesProvider>
                                                    {children}
                                                </VirtualAttributesProvider>
                                            </EquippedRingsProvider>
                                        </EquippedArmorSetProvider>
                                    </EquippedWeaponsProvider>
                                </FocusedAttributeProvider>
                            </TwoHandingProvider>
                        </SortingConfigProvider>
                    </WikiTargetProvider>
                </WeaponSortingProvider>
            </Tooltip.Provider>
        </WeaponInventoryProvider>
    );
}

export function renderWithProviders(ui: ReactElement) {
    return render(<TestProviders>{ui}</TestProviders>);
}
