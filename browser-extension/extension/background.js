chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(()=>chrome.contextMenus.create({id:'slop-selection',title:'Slop Detector: analizza selezione / analyze selection',contexts:['selection']}));
  chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:false}).catch(console.error);
});
chrome.contextMenus.onClicked.addListener((info,tab)=>{
  if(info.menuItemId!=='slop-selection'||!tab?.id)return;
  chrome.storage.session.set({pendingSelection:{text:info.selectionText||'',tabId:tab.id,title:tab.title||'',url:tab.url||'',at:Date.now()}}).catch(console.error);
  // Toolbar popup is the default; keep the side panel for older browser builds.
  if(typeof chrome.action.openPopup==='function'){
    chrome.action.openPopup({windowId:tab.windowId}).catch(()=>{chrome.sidePanel.open({tabId:tab.id}).catch(console.error)});
  }else chrome.sidePanel.open({tabId:tab.id}).catch(console.error);
});
