import { App, FrontMatterCache, MarkdownView, moment, SuggestModal, TFile } from "obsidian"
import UsefulCommands from "./main"
import { createNewNotePath, dateInputBare, getDefaultFolder, paste, updateAliasesForFile, wrap } from "./utils"
import { DateInputModal } from "./modals"





export const registerCommands = (plugin: UsefulCommands) => {
    plugin.addCommand({
            id: "reload-one-tab",
            name: "Обновить активную вкладку",
            callback: async () => {
				//@ts-ignore				
                plugin.app.workspace.getMostRecentLeaf()?.rebuildView()
            }
        })

		plugin.addCommand({
            id: "reading-mode",
            name: "Режим просмотра",
            checkCallback: (checking) => {
				let view = plugin.app.workspace.getActiveViewOfType(MarkdownView)
				let state = view?.getState()
				if (state && state.mode != "preview") {
					if (!checking) {
					state.mode = "preview";
					view?.setState(state, {history: true})
					}
					return true
				}
				return false
				}
        })

        plugin.addCommand({
            id: "live-preview-mode",
            name: "Режим редактирования",
            checkCallback: (checking) => {
				let view = plugin.app.workspace.getActiveViewOfType(MarkdownView)
				let state = view?.getState()
				if (state && (state.mode != "source" || state.source)) {
				if (!checking) {
					state.mode = "source";
					state.source = false;
					view?.setState(state, {history: true})
				}
				return true
				}
				return false
			}
        })

        plugin.addCommand({
            id: "source-mode",
            name: "Режим исходного кода",
            checkCallback: (checking) => {
				let view = plugin.app.workspace.getActiveViewOfType(MarkdownView)
				let state = view?.getState()
				if (state && (state.mode != "source" || !state.source)) {
				if (!checking) {
					state.mode = "source";
					state.source = true;
					view?.setState(state, {history: true})
				}
				return true
				}
				return false
			}
        })

		plugin.addCommand({
            id: "copy-wikilink",
            name: "Копировать ссылку на заметку",
            callback: async () => {
                let file = plugin.app.workspace.getActiveFile()
				if (file instanceof TFile) {
					let link = plugin.app.fileManager.generateMarkdownLink(file, "", "", file.basename)
                	await navigator.clipboard.writeText(link)
				}
            }
        })

		plugin.addCommand({
            id: "fast-bookmark",
            name: "Быстрая закладка",

			checkCallback: (checking) => {
				let bookmarksPlugin = plugin.app.internalPlugins.getEnabledPluginById("bookmarks")
				let file = plugin.app.workspace.getActiveFile();
				if (!(bookmarksPlugin && file instanceof TFile)) return false
				let existingBookmark = bookmarksPlugin.items.find((i) => i.path == file.path);
		
				if (bookmarksPlugin && !existingBookmark) {
					if (!checking) {
					let fileObj = {
						type: "file",
						path: file.path
					};
                    //@ts-ignore
					bookmarksPlugin.addItem(fileObj);
					}
					return true
				}
				return false
				}

        })


		plugin.addCommand({
            id: "next-note",
            name: "Следующая заметка",
            callback: async () => {
				let currentFile = plugin.app.workspace.getActiveFile()
				if (currentFile instanceof TFile) {
					let files = plugin.app.vault.getFiles()
					files.sort((a,b) => (a.path > b.path) ? 1 : ((b.path > a.path) ? -1 : 0))
					let index = files.indexOf(currentFile)
					let nextFile = files[index + 1]
					if (nextFile) {
						let leaf = plugin.app.workspace.getLeaf()
						leaf.openFile(nextFile)
					}
				}
            }
        })

        plugin.addCommand({
            id: "prev-note",
            name: "Предыдущая заметка",
            callback: async() => {
                let currentFile = plugin.app.workspace.getActiveFile()
				if (currentFile instanceof TFile) {
					let files = plugin.app.vault.getFiles()
					files.sort((a,b) => (a.path > b.path) ? 1 : ((b.path > a.path) ? -1 : 0))
					let index = files.indexOf(currentFile)
					let prevFile = files[index - 1]
					if (prevFile) {
						let leaf = plugin.app.workspace.getLeaf()
						leaf.openFile(prevFile)
					}
				}
            }
        })




		plugin.addCommand({
            id: "run-shell",
            name: "Вызвать shell скрипт",
            callback: async() => {
                let files = plugin.app.vault.getFiles()
				let shellFiles = files.filter(f => f.extension == "sh")
	
				class SelectShellFiles extends SuggestModal<TFile> {
					constructor(app: App) {
						super(app);
					}
					getSuggestions(query: string): TFile[] {
						return shellFiles
					}
					async renderSuggestion(file: TFile, el: HTMLElement) {
						el.append(file.basename)
					}
					onChooseSuggestion(file: TFile, evt: MouseEvent | KeyboardEvent) {
						//@ts-ignore
						let path = plugin.app.vault.adapter.path
						//@ts-ignore
						let basePath = plugin.app.vault.adapter.basePath
						let scriptPath = file.path
						let cmd = '"' + path.join(basePath, scriptPath) + '"'
						const { promisify } = require('util'); 
						const exec = promisify(require('child_process').exec); 
						exec(cmd);
					}
				}
				new SelectShellFiles(plugin.app).open()
            }
        })





		plugin.addCommand({
            id: "extract-to-new-note",
            name: "Извлечь выделение в новую заметку",
            callback: async () => {
                let editor = plugin.app.workspace.activeEditor?.editor
                let selection = editor?.getSelection()
                if (editor && selection && selection.trim().length > 0) {
                    let firstLine = selection.trim()
                        .replace(/(.*?)(\n.*)/s, "$1")
                        .replaceAll(/[#\[\]\|\*"\\\/<>:?]/g, "")
                        .slice(0, 100).trim()

					let folder = getDefaultFolder(plugin)
                    let path = createNewNotePath(firstLine, folder, 0)
					let data = "---\naliases:\n  - '" + firstLine + "'\n---\n\n" + selection
                    let newFile = await plugin.app.vault.create(path, data)
                    let link = plugin.app.fileManager.generateMarkdownLink(newFile, "")
					link = link.replace("]]", "|" + firstLine + "]]")
					
                    editor.replaceSelection(link + " ")
                }
            }       
        })


		plugin.addCommand({
            id: "add-link-with-alias",
            name: "Вставить ссылку с алиасом",
            callback: async () => {
                let editor = plugin.app.workspace.activeEditor?.editor
                let selection = editor?.getSelection()
                if (editor && selection && selection.trim().length > 0 && !selection.includes("\n")) {
					selection = selection.trim()
					let existingFile = plugin.app.metadataCache.getFirstLinkpathDest(selection, "")
					let link = "[[" + selection + "|" + selection + "]]"
					if (existingFile) {
						let cache = plugin.app.metadataCache.getFileCache(existingFile)
						let alias = cache?.frontmatter?.aliases?.find((a: string) => a == selection)
						if (!alias) {
							plugin.app.fileManager.processFrontMatter(existingFile, (fm: FrontMatterCache) => {
								fm.aliases.push(selection)
							})
						}
						link = plugin.app.fileManager.generateMarkdownLink(existingFile, "")
						link = link.replace("]]", "|" + selection + "]]")
					} 
					editor.replaceSelection(link)
                }
            }       
        })



		plugin.addCommand({
            id: "update-aliases-for-current-file",
            name: "Обновить алиасы",
            callback: async () => {
                let file = plugin.app.workspace.getActiveFile()
				if (file instanceof TFile) {
					updateAliasesForFile(file, plugin)
				}
            }       
        })


		plugin.addCommand({
            id: "update-aliases-for-all-files",
            name: "Обновить алиасы для всех файлов",
            callback: async () => {
                let files = plugin.app.vault.getFiles()
				files = files.filter(f => !f.path.startsWith("_/"))

				await Promise.all(files.map(async file => {
					if (file instanceof TFile && file.extension == "md") {
						updateAliasesForFile(file, plugin)
					} 
					return
				}))
				new Notice("Updated aliases in all files")
            }       
        })






		plugin.addCommand({
            id: "download-all-attachments",
            name: "Загрузить вложения для всех заметок",
            callback: async () => {
                let files = plugin.app.vault.getFiles()
                for (let file of files) {
                    if (file instanceof TFile) {
                        console.log(file)

                        try {
                            await plugin.app.fileManager.downloadAttachmentsForNote(file)
                        } catch(e) {
                            console.log("Can not load attachment")
                        }
                        
                        console.log("loaded")
                    }
                }
                console.log("Все вложения загружены")
            }
        })










		plugin.addCommand({
            id: "paste-em-dash",
            name: "Вставить тире",
			callback: async () => {
				paste("—")
			}
        })

        plugin.addCommand({
            id: "paste-checkbox",
            name: "Вставить флажок",
            callback: async () => {
                paste("- [ ]")
            }
        })

        plugin.addCommand({
            id: "paste-squarebrackets",
            name: "Вставить квадратные скобки",
            callback: async () => {
                wrap("[[", "]]")
            }
        })

        plugin.addCommand({
            id: "paste-russian-quotes",
            name: "Вставить кавычки-ёлочки",
            callback: async () => {
                wrap("«", "»")
            }
        })

        plugin.addCommand({
            id: "paste-pipe",
            name: "Вставить вертикальную черту",
            callback: async () => {
                paste("|")
            }
        })

        plugin.addCommand({
            id: "paste-hashtag",
            name: "Вставить хэштэг",
            callback: async () => {
                paste("#")
            }
        })

        plugin.addCommand({
            id: "paste-caret",
            name: "Вставить шапочку",
            callback: async () => {
                paste("^")
            }
        })

        plugin.addCommand({
            id: "paste-ampersand",
            name: "Вставить амперсанд",
            callback: async () => {
                paste("&")
            }
        })

        plugin.addCommand({
            id: "paste-dollar",
            name: "Вставить доллар",
            callback: async () => {
                paste("$")
            }
        })

        plugin.addCommand({
            id: "paste-at-the-rate",
            name: "Вставить собаку",
            callback: async () => {
                paste("@")
            }
        })

        plugin.addCommand({
            id: "paste-tilde",
            name: "Вставить тильду",
            callback: async () => {
                paste("~")
            }
        })

        plugin.addCommand({
            id: "paste-codeblock",
            name: "Вставить блок кода",
            callback: async () => {
                wrap("```\n", "\n```\n", "end")
            }
        })








		plugin.addCommand({
            id: "clear-note-content",
            name: "Очистить заметку",
            callback: async () => {
                let file = plugin.app.workspace.getActiveFile()
				if (file instanceof TFile) {
					plugin.app.vault.process(file, (content) => {
					return content.replace(/^(---\n.*?\n---\n)(.*)/msgi, "$1\n")
					})
				}
                
            }
        })


        plugin.addCommand({
            id: "clear-empty-paragraphs",
            name: "Удалить пустые абзацы",
            callback: async () => {
                let file = plugin.app.workspace.getActiveFile()  as TFile
				if (file instanceof TFile) {
					plugin.app.vault.process(file, (content) => {
					return content.replaceAll(/\n\s+\n/g, "\n\n")
					})
				}
            }
        })






		plugin.addCommand({
            id: "add-footnote",
            name: "Вставить сноску",
            callback: () => {

                const getFootnoteNum = (content: string, num: number) => {
                    if (content.includes("[^" + num + "]")) {
                        return getFootnoteNum(content, num + 1)
                    } else return "[^" + num + "]"
                }

                let editor = plugin.app.workspace.activeEditor?.editor
				if (editor) {
					let content = editor.getRange({line: 0, ch: 0}, {line: editor.lastLine() + 1, ch: 0})
					let footnoteNum = getFootnoteNum(content, 1)
					editor.replaceSelection(footnoteNum)
					editor.setLine(editor.lastLine() + 2, "\n\n" + footnoteNum + ": ")
				}
                
            }
        })




        plugin.addCommand({
            id: "date",
            name: "Дата",
            icon: "calendar-check",
            callback: async () => {
                let editor = plugin.app.workspace.activeEditor?.editor
                if(!editor) return

                new DateInputModal(plugin, (dateObject) => {


                    let format = dateObject.format
                    let date = dateObject.date
                    let momentDate = moment(date)

                    if (format == "Ссылка на ежедневную заметку") {
                        let dateName = momentDate.format("DD MMMM yyyy")
                        date = "[[Ежедневник/" + date + "|" + dateName + "]]"
                    }

                    if (format == "Дата (встроенное свойство)") {  
                        date = "(дата:" + ": " + date + ")"  
                    }

                    if (format == "Строка (локальный формат)") {  
                        date = momentDate.format("DD.MM.yyyy")
                    }

                    if (format == "Строка (только дата)") {  
                        date = momentDate.format("DD MMMM yyyy")
                    }

                    if (format == "Строка (с днём недели)") {  
                        let dateString = momentDate.format("DD MMMM yyyy")
                        let weekday = momentDate.format("dddd")
                        weekday = weekday.charAt(0).toUpperCase() + weekday.slice(1)
                        date = dateString + " — " + weekday
                    }

                    editor.replaceSelection(date)

                }).open() 
                

                
                
            }
        })




}