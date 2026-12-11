import { EventRef, Modal, moment, Setting } from "obsidian";
import UsefulCommands from "./main";

export const DateInputModal = class extends Modal {

    result: {
        date: string,
        format: string
    }
    callBack: (result: any) => void

    constructor(plugin: UsefulCommands, callBack: (result: any) => void) {
    super(plugin.app);
    this.eventInput = this.eventInput.bind(this)
    this.result = {
        date: "",
        format: ""
    }
    this.callBack = callBack
    }
    eventInput(e: KeyboardEvent) {
        if (e.key === "Enter") {
            e.preventDefault();
            this.callBack(this.result)
            this.close()
        }
    }
    onOpen() {
        const {contentEl} = this
        const today = moment().format("YYYY-MM-DD")
        contentEl.createEl("h1", {text: "Дата"})

        new Setting(contentEl)
        .setName("Выбрать дату")
        .addText((text) => {
            text.setValue(today)
            this.result.date = today
            text.onChange((value) => {
            this.result.date = value
            })
            text.inputEl.type = "date"
        })

        new Setting(contentEl)
        .setName("Формат")
        .addDropdown(drop => {
            const options = [
                "ISO", 
                "Ссылка на ежедневную заметку", 
                "Дата (встроенное свойство)",
                "Строка (только дата)",
                "Строка (с днём недели)",
                "Строка (локальный формат)"
            ]
            drop.addOptions(options)
            drop.onChange((value) => {
                this.result.format = options[value]
            })
        })

        new Setting(contentEl).addButton((btn) => btn
        .setButtonText("Сохранить")
        .setCta()
        .onClick(() => {
            this.callBack(this.result)
            this.close()
        }))
        

        contentEl.addEventListener("keydown", this.eventInput)
    }
    onClose() {
        const {contentEl} = this
        contentEl.empty()
        this.contentEl.removeEventListener("keydown", this.eventInput)
    } 
}






