
interface QuantitySelectorProps {
    quantity: number;
    onQuantityChange: (quantity: number) => void;
    maxStock: number | null;
    compact?: boolean;
}

const QuantitySelector = ({
    quantity,
    onQuantityChange,
    maxStock,
    compact = false,
}: QuantitySelectorProps) => {
    const stockUnavailable = maxStock === null || maxStock <= 0;

    const decrease = () => {
        onQuantityChange(Math.max(1, quantity - 1));
    };
    const increase = () => {
        if (stockUnavailable) return
        onQuantityChange(Math.min(maxStock ?? 0, quantity + 1));
    };

    return (
        <div className={compact ? "flex flex-col items-start gap-1" : "space-y-3 flex flex-col sm:flex-row sm:items-center sm:gap-3"}>
            <div className={compact ? "sr-only" : "flex flex-col my-2 sm:mx-0 sm:me-2"}>
                <label className="font-medium flex self-center justify-center sm:text-base lg:text-lg">Cantidad</label>
                {
                    stockUnavailable && (<label className="text-error font-semibold font-sm">sin stock</label>)
                }
            </div>

            <div className="
                flex items-center w-fit
                text-sm sm:text-base lg:text-lg
            ">
                <button
                    type="button"
                    onClick={decrease}
                    disabled={quantity <= 1 || maxStock === 0 || stockUnavailable}
                    aria-label="Disminuir cantidad"
                    className="
                        size-9 sm:size-10 disabled:opacity-40 border-[1.6px] border-border rounded-3xl
                        leading-none pl-[1px] pb-[1px] mr-1 sm:mr-3 transition-colors duration-300
                        hover:bg-primary-soft active:text-surface active:duration-0
                    "
                >
                    −
                </button>

                <span role="status" aria-live="polite" aria-atomic="true" className="w-10 text-center tabular-nums">
                    <span className="sr-only">Cantidad seleccionada: </span>
                    {quantity}
                </span>

                <button
                    type="button"
                    onClick={increase}
                    disabled={stockUnavailable || quantity >= maxStock }
                    aria-label="Aumentar cantidad"
                    className="
                        size-9 sm:size-10 disabled:opacity-40 border-[1.6px] border-border rounded-3xl
                        leading-none pl-[1px] pb-[1px] ml-1 sm:ml-3 transition-colors duration-300
                        hover:bg-primary-soft active:text-surface active:duration-0
                    "
                >
                    +
                </button>
            </div>
        </div>
    );
};

export default QuantitySelector;
