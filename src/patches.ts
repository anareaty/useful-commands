import { around, dedupe } from "monkey-around";
import UsefulCommands from "./main";
import { setIcon } from "obsidian";


export const installCommandPalletesPatch = (plugin: UsefulCommands) => {

    let modifiedCommands: Record<string, any> = {
        "pretty-properties:toggle-hidden-properties": {
            icon: "list", 
            name: "Показать / спрятать свойства"
        }, 
        "app:reload": { 
            name: "Перезагрузить"
        },
        "tasknotes:open-tasks-view": {
            icon: "lucide-list-todo",
            name: "Задачи"  
        },
        "daily-notes": {
            name: "Сегодня"
        },
        "app:open-settings": {
            name: "Настройки"
        },
        "global-search:open": {
            name: "Поиск"
        },
        "switcher:open": {
            icon: "file-search",
            name: "Перейти к заметке"
        },
        "zk-prefixer": {
            icon: "file-plus",
            name: "Новая заметка",
        },
        "bookmarks:unbookmark-current-view": {
            icon: "bookmark-x",
            name: "Удалить из закладок",
        }, 
        "app:delete-file": {
            warning: true
        }

    }

    let cp = plugin.app.internalPlugins.getEnabledPluginById("command-palette")
    if (!cp) return
    
    plugin.uninstallCommandPalletesPatch = around(cp.modal, {
        renderSuggestion(old) {
            return dedupe("patch-cp-around-key", old, (...args) => {
                let el = args[1]
                let item = args[0].item
                let id = item.id
                let pinned = cp.options.pinned.find(c => c == id)

                if (pinned) {
                    
                    let name = item.name
                    name = name.replace("Useful Commands: ", "")
                    
                    item.name = modifiedCommands[id]?.name || name
                    let icon = modifiedCommands[id]?.icon || app.commands.commands[id]?.icon || "pin"
                    el.classList.add("mod-pinned")
                    let iconEl = el.createEl("span", {cls: "icon-el"})

                    iconEl.setCssProps({
                        "vertical-align": "middle",
                        "margin-right": "8px"
                    })
                    setIcon(iconEl, icon)

                    if (modifiedCommands[id]?.warning) {
                        el.setCssProps({
                            "color": "var(--text-error)"
                            })
                    }
                }

                el.setCssProps({
                    "align-items": "normal",
                })

                return old && old.apply(this, args)
            })
        }
    })
}