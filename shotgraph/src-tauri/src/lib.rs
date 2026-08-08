use tauri::{
    menu::{MenuBuilder, MenuItemBuilder, SubmenuBuilder},
    Emitter,
};

fn command_item<R: tauri::Runtime, M: tauri::Manager<R>>(manager: &M, id: &str, label: &str, accelerator: &str) -> tauri::Result<tauri::menu::MenuItem<R>> {
    MenuItemBuilder::with_id(id, label)
        .accelerator(accelerator)
        .build(manager)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let handle = app.handle().clone();
            let new_project = command_item(&handle, "new-project", "New Project", "CmdOrCtrl+N")?;
            let import = command_item(&handle, "import-data", "Import Data…", "CmdOrCtrl+I")?;
            let export = command_item(&handle, "export-workspace", "Export Workspace…", "CmdOrCtrl+E")?;
            let close = command_item(&handle, "close-window", "Close Window", "CmdOrCtrl+W")?;
            let undo = command_item(&handle, "undo", "Undo", "CmdOrCtrl+Z")?;
            let redo = command_item(&handle, "redo", "Redo", "CmdOrCtrl+Shift+Z")?;
            let find = command_item(&handle, "find", "Find", "CmdOrCtrl+F")?;
            let overview = command_item(&handle, "show-overview", "Show Overview", "CmdOrCtrl+1")?;
            let my_work = command_item(&handle, "show-my-work", "Show My Work", "CmdOrCtrl+2")?;
            let schedule = command_item(&handle, "show-schedule", "Show Schedule", "CmdOrCtrl+3")?;
            let review = command_item(&handle, "show-review", "Show Review", "CmdOrCtrl+4")?;
            let help = command_item(&handle, "open-help", "Shotgraph Help", "F1")?;
            let settings = command_item(&handle, "open-settings", "Settings…", "CmdOrCtrl+,")?;

            let app_menu = SubmenuBuilder::new(&handle, "Shotgraph")
                .item(&settings)
                .item(&help)
                .build()?;
            let file_menu = SubmenuBuilder::new(&handle, "File")
                .item(&new_project)
                .separator()
                .item(&import)
                .item(&export)
                .separator()
                .item(&close)
                .build()?;
            let edit_menu = SubmenuBuilder::new(&handle, "Edit")
                .item(&undo)
                .item(&redo)
                .separator()
                .item(&find)
                .build()?;
            let view_menu = SubmenuBuilder::new(&handle, "View")
                .item(&overview)
                .item(&my_work)
                .item(&schedule)
                .item(&review)
                .build()?;
            let window_menu = SubmenuBuilder::new(&handle, "Window")
                .item(&close)
                .build()?;
            let help_menu = SubmenuBuilder::new(&handle, "Help")
                .item(&help)
                .build()?;
            let menu = MenuBuilder::new(&handle)
                .items(&[&app_menu, &file_menu, &edit_menu, &view_menu, &window_menu, &help_menu])
                .build()?;
            app.set_menu(menu)?;
            Ok(())
        })
        .on_menu_event(|app, event| {
            let _ = app.emit("shotgraph-command", event.id().0.clone());
        })
        .run(tauri::generate_context!())
        .expect("error while running Shotgraph");
}
