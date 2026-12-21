"use client";

import { useTranslations } from "next-intl";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEFINITIONS, type Definition } from "@/lib/technologies";
import { useDefinition } from "./definition-provider";

/** Selector for what counts as "renewable", with a one-line explanation of the active choice. */
export function DefinitionPicker() {
  const t = useTranslations("Definition");
  const { definition, setDefinition } = useDefinition();

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <Label htmlFor="definition">{t("label")}</Label>
        <Select value={definition} onValueChange={(v) => setDefinition(v as Definition)}>
          <SelectTrigger id="definition" className="w-72 max-w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DEFINITIONS.map((d) => (
              <SelectItem key={d} value={d}>
                {t(`name_${d}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <p className="max-w-3xl text-xs text-muted-foreground" aria-live="polite">
        {t(`description_${definition}`)}
      </p>
    </div>
  );
}
