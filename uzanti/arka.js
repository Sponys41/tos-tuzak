// Simgeye basınca yan panel açılır; activeTab izni de yalnızca o sekme için bu tıklamayla verilir.
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false });
chrome.action.onClicked.addListener((sekme) => {
  chrome.sidePanel.setOptions({ tabId: sekme.id, path: `panel.html?sekme=${sekme.id}`, enabled: true });
  chrome.sidePanel.open({ tabId: sekme.id });
});
