import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
    existingSeries: string[];
    series: string;
    seriesMode: "existing" | "new" | "none";
    onModeChange: (mode: "existing" | "new" | "none") => void;
    onSeriesChange: (value: string) => void;
}

export default function BlogSeriesSelect({ existingSeries, series, seriesMode, onModeChange, onSeriesChange }: Props) {
    return (
        <div className="space-y-2">
            <Label>Series (optional)</Label>
            <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                        type="radio"
                        checked={seriesMode === "none"}
                        onChange={() => { onModeChange("none"); onSeriesChange(""); }}
                    />
                    None
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                        type="radio"
                        checked={seriesMode === "existing"}
                        onChange={() => onModeChange("existing")}
                        disabled={existingSeries.length === 0}
                    />
                    Existing Series
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                        type="radio"
                        checked={seriesMode === "new"}
                        onChange={() => { onModeChange("new"); onSeriesChange(""); }}
                    />
                    New Series
                </label>
            </div>
            {seriesMode === "existing" && (
                <select
                    value={series}
                    onChange={e => onSeriesChange(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                    <option value="">Select a series</option>
                    {existingSeries.map(s => (
                        <option key={s} value={s}>{s}</option>
                    ))}
                </select>
            )}
            {seriesMode === "new" && (
                <Input
                    value={series}
                    onChange={e => onSeriesChange(e.target.value)}
                    placeholder="Enter new series name"
                    aria-label="new"
                />
            )}
        </div>
    )
}