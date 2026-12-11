import { moment } from "obsidian";
import UsefulCommands from "./main";
import { dateInputBare } from "./utils";




export const registerEvents = (plugin: UsefulCommands) => {






    // Добавить команды в меню редактора


    plugin.registerEvent(plugin.app.workspace.on("editor-menu", (menu, editor, info) => {
        menu.addItem((item) => item
            .setTitle("Дата (ссылка)")
            .setSection("date")
            .setIcon("calendar-check")
            .onClick(async (e) => {

                let cursorCoords = editor.cm.coordsAtPos(editor.cm.state.selection.main.head)
                if (!cursorCoords) return
                let inputTop = `${cursorCoords.bottom}px`
                let inputLeft = `${cursorCoords.left}px`

                if (e instanceof MouseEvent) {
                    inputTop = `${e.clientY}px`
                    inputLeft = `${e.clientX}px`
                }

                let el = editor.containerEl.parentElement?.parentElement
                if (!el) return

                let date = await dateInputBare(inputTop, inputLeft, el)
                if (date) {
                    let momentDate = moment(date)
                    let dateName = momentDate.format("DD MMMM yyyy")
                    let dateString = "[[Ежедневник/" + date + "|" + dateName + "]] "
                    editor.replaceSelection(dateString)
                    editor.focus() 
                }
            })
        )

        menu.addItem((item) => item
            .setTitle("Дата и время")
            .setSection("date")
            .setIcon("calendar-clock")
            .onClick(async () => {
                let dateTime = moment().format("DD MMMM YYYY — HH:mm")
                editor.replaceSelection(dateTime)
            })
        )

        menu.addItem((item) => item
            .setTitle("Время")
            .setSection("date")
            .setIcon("clock")
            .onClick(async () => {
                let time = moment().format("HH:mm")
                editor.replaceSelection(time)
            })
        )


    }))














    // Добавить команды файла в новое меню вкладки
    // Возможно, меню изменится после обновления, так что это временное решение

    plugin.registerEvent(
      plugin.app.workspace.on("leaf-menu", (menu, view) => {

        //@ts-ignore
        if (!menu.__cmdrMenuScope) {
            //@ts-ignore
          let fileSubmenu = menu.items.find(i => i.section == "view" && i.submenu?.__cmdrMenuScope == "fileMenuItems")

          if (fileSubmenu) {
            //@ts-ignore
            let fileSubItems = fileSubmenu.submenu?.items
            for (let fileItem of fileSubItems) {

              let title = fileItem.titleEl.innerText
              let icon = fileItem.iconEl?.firstChild?.className?.baseVal?.replace("svg-icon", "").trim()

              if (title == "Переименовать" ||
                  title == "Удалить файл" ||
                  title == "Переместить файл в..." ||
                  fileItem.section == "cmdr"
              ) {
                menu.addItem(item => {

                  item.setTitle(title)
                  .setSection(fileItem.section)
                  .onClick(fileItem.callback)

                  if (icon) {
                    item.setIcon(icon)
                  }

                  if (title == "Удалить файл") {
                    item.setWarning(true)
                  }
                  return item
                })
              } 
            }
          }
        }
      })
    )
}