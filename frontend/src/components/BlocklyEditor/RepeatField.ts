import styles from "./RepeatField.module.css";

// Brojčano polje s vlastitim prozorom za unos broja ponavljanja.
export function registerRepeatField(Blockly: typeof import("blockly")){

    if(Blockly.registry.hasItem(Blockly.registry.Type.FIELD, "field_robot_repeat"))
        return;

    class RepeatField extends Blockly.FieldNumber{

        private repeatDialog: HTMLDialogElement | null = null;

        static fromJson(options: Parameters<typeof Blockly.FieldNumber.fromJson>[0]){
            return new RepeatField(
                Number(options.value ?? 3),
                Number(options.min ?? 1),
                Number(options.max ?? 10),
                1
            );
        }

        protected showEditor_(): void{

            if(this.repeatDialog)
                return;

            let value = Number(this.getValue());
            const min = this.getMin();
            const max = this.getMax();

            const dialog = document.createElement("dialog");

            dialog.className = styles.dialog;
            dialog.setAttribute("aria-label", "Broj ponavljanja");

            dialog.innerHTML = `
                <h2 class="${styles.title}">
                    Koliko puta ponoviti?
                </h2>

                <div class="${styles.counter}">
                    <button type="button" class="${styles.counterButton}"
                        data-action="minus" aria-label="Smanji broj">−</button>

                    <output class="${styles.number}" aria-live="polite"></output>

                    <button type="button" class="${styles.counterButton}"
                        data-action="plus" aria-label="Povećaj broj">+</button>
                </div>

                <p class="${styles.hint}">
                    Od ${min} do ${max} puta
                </p>

                <div class="${styles.actions}">
                    <button type="button" class="${styles.cancelButton}"
                        data-action="cancel">Odustani</button>

                    <button type="button" class="${styles.confirmButton}"
                        data-action="confirm">Potvrdi</button>
                </div>
            `;

            const number = dialog.querySelector<HTMLOutputElement>("output")!;
            const minus = dialog.querySelector<HTMLButtonElement>('[data-action="minus"]')!;
            const plus = dialog.querySelector<HTMLButtonElement>('[data-action="plus"]')!;
            const cancel = dialog.querySelector<HTMLButtonElement>('[data-action="cancel"]')!;
            const confirm = dialog.querySelector<HTMLButtonElement>('[data-action="confirm"]')!;

            const update = () => {
                number.value = String(value);
                minus.disabled = value <= min;
                plus.disabled = value >= max;
            };

            minus.onclick = () => {
                value = Math.max(min, value - 1);
                update();
            };

            plus.onclick = () => {
                value = Math.min(max, value + 1);
                update();
            };

            cancel.onclick = () => {
                dialog.close();
            };

            confirm.onclick = () => {
                this.setValue(value);
                dialog.close();
            };

            dialog.addEventListener("keydown", (event) => {
                event.stopPropagation();
            });

            dialog.addEventListener("close", () => {
                dialog.remove();

                if(this.repeatDialog === dialog)
                    this.repeatDialog = null;
            }, { once: true });

            this.repeatDialog = dialog;

            update();

            document.body.appendChild(dialog);
            dialog.showModal();
        }

        dispose(): void{
            const dialog = this.repeatDialog;

            if(dialog?.open)
                dialog.close();

            dialog?.remove();
            this.repeatDialog = null;

            super.dispose();
        }
    }

    Blockly.fieldRegistry.register("field_robot_repeat", RepeatField);
}