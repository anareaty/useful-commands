import { FrontMatterCache, TFile } from "obsidian"
import UsefulCommands from "./main"

export const paste = (text: string) => {
		let selection = window.getSelection()
		
		if (selection && selection.getRangeAt && selection.rangeCount) {
			let range = selection.getRangeAt(0)
			range.deleteContents()
			range.insertNode(document.createTextNode(text))
			selection.collapseToEnd()
		}
    }



export const wrap = (startText: string, endText: string, collapse?:string) => {
        let selection = window.getSelection()
        if (selection && selection.getRangeAt && selection.rangeCount && selection.anchorNode && selection.focusNode) {
            let newRange = document.createRange()
            newRange.setStart(selection.anchorNode, selection.anchorOffset)
            newRange.setEnd(selection.focusNode, selection.focusOffset)
            let cursorAtStart = newRange.collapsed

            let text = selection.toString()
            let range = selection.getRangeAt(0)
            range.deleteContents()
            let newNode = document.createTextNode(text)
            let startNode = document.createTextNode(startText)
            let endNode = document.createTextNode(endText)
            range.insertNode(endNode)
            range.insertNode(newNode)
            range.insertNode(startNode)
            range.selectNode(newNode)

            if (cursorAtStart) {
                range.collapse(false)
                selection.extend(newNode, 0) 
            }

            if (collapse == "end") {
                selection.collapseToEnd()
            } else if (collapse == "start") {
                selection.collapseToStart()
            }
        }
    }





	

	export const createNewNotePath = (noteName: string, noteFolder: string, num: number):string => {
        let numString = ""
        if (num > 0) {numString = " " + num}
        let path = noteName + numString + ".md"

        if (noteFolder && noteFolder != "") {
            path = noteFolder + "/" + noteName + numString + ".md"
        }

		//@ts-ignore
        let checkPath = plugin.app.vault.getAbstractFileByPathInsensitive(path)

        if (checkPath) {
            return createNewNotePath(noteName, noteFolder, num + 1)
        } else return path
    }


	export const getDefaultFolder = (plugin: UsefulCommands) => {
		let folder = ""
		//@ts-ignore
		let config = plugin.app.vault.config
		if (config.newFileLocation == "current") {
			let currentFile = plugin.app.workspace.getActiveFile()
			if (currentFile instanceof TFile) {
				folder = currentFile.parent?.path || ""
			}
		} else if (config.newFileLocation == "folder") {
			folder = config.newFileFolderPath || ""
		}
		return folder
	}


	export const updateAliasesForFile = (file: TFile, plugin: UsefulCommands) => {
		let resolvedLinks = plugin.app.metadataCache.resolvedLinks
		let aliases: string[] = []
		for (let filePath in resolvedLinks) {
			if (resolvedLinks[filePath]?.[file.path]) {
				let backlinkFile = plugin.app.vault.getAbstractFileByPath(filePath)
				if (backlinkFile instanceof TFile) {
					let cache = plugin.app.metadataCache.getFileCache(backlinkFile)
					let links = cache?.links
					if (links) {
						links.forEach(l => {
							let linkText = l.link
							let linkFile = plugin.app.metadataCache.getFirstLinkpathDest(linkText, filePath)
							if (file.path == linkFile?.path && l.displayText) {
								aliases.push(l.displayText)
							}
						})
					}
				}
			}
		}

		if (aliases.length > 0) {
			plugin.app.fileManager.processFrontMatter(file, (fm: FrontMatterCache) => {
				let existingAliases = fm.aliases
				if (!existingAliases) existingAliases = []
				for (let alias of aliases) {
					if (!existingAliases.find((a: string) => a == alias)) {
						existingAliases.push(alias)
					}
				}
				fm.aliases = existingAliases
			})
		}
	}




export const dateInputBare = async (inputTop: string, inputLeft: string, containerEl: HTMLElement) => {
    let data = new Promise((resolve, reject) => {
        const dateInput = document.body.createEl('input', {type: "date"});
                
        dateInput.setCssStyles({
            position: "absolute",
            left: inputLeft,
            top: inputTop,
            opacity: '0',
            width: '1px',
            height: '1px',
            zIndex: '10000'
        })

        dateInput.onchange = () => {
            let date = dateInput.value;
            resolve(date)
            cleanup();
        }

        // Удаляем элемент при закрытии или потере фокуса
        const cleanup = () => {
            if (dateInput.parentNode) {
                dateInput.remove();
            }
            window.removeEventListener('click', cleanupOutside);
        };

        const cleanupOutside = (e: PointerEvent) => {
            if (e.target !== dateInput) {
                cleanup();
            }
        };

        // Закрываем при клике вне инпута
        window.addEventListener('click', cleanupOutside, { capture: true });

        dateInput.focus()
        dateInput.showPicker()

    })
    
    return data
}