// ==========================================
// ASSET TAGGING APP - GOOGLE SHEETS BACKEND (v3)
// ==========================================
// This version includes "Full Cloud Sync" to prevent duplicate tags
// even if they were manually typed into the sheet.

function doPost(e) {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const data = JSON.parse(e.postData.contents);
    
    // Exactly 22 columns matching your setup
    const headersList = [
      "Sr. No.", "Date", "SOL Code", "Sol Name", "Existing Tag Number",
      "New Barcode", "Assets Name", "Assets Description", "Qty", "Make",
      "Model", "Serial Number", "User name", "Emp Id", "Asset Condition",
      "Tagging status", "Floor", "Location", "Sub-Location",
      "Spoc Name and number", "Auditor Name", "Remarks"
    ];
    
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(headersList);
      sheet.getRange(1, 1, 1, headersList.length).setFontWeight("bold").setBackground("#dcfce7");
    }

    const rowData = [];
    for (let i = 0; i < headersList.length; i++) {
        rowData.push(data[headersList[i]] || ""); 
    }
    
    sheet.appendRow(rowData);
    
    return ContentService.createTextOutput(JSON.stringify({ 
      success: true, 
      totalEntries: sheet.getLastRow() - 1 
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ 
      success: false, 
      error: error.message 
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Handle GET request to return the current number of rows AND the used tags
function doGet(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const lastRow = sheet.getLastRow();
    
    // 1. Calculate the last Serial Number
    let maxSerial = 0;
    if (lastRow > 1) {
      const lastSerialValue = sheet.getRange(lastRow, 1).getValue();
      maxSerial = parseInt(lastSerialValue, 10);
      if (isNaN(maxSerial)) maxSerial = lastRow - 1;
    }

    // 2. NEW: Get every barcode currently in Column F (New Barcode)
    // This allows the app to block duplicates even if typed manually.
    let usedTags = [];
    if (lastRow > 1) {
       // Values from Row 2 to the end in Column 6 (F)
       const tagsRange = sheet.getRange(2, 6, lastRow - 1, 1).getValues();
       usedTags = tagsRange.map(row => String(row[0]).trim()).filter(t => t !== "");
    }
    
    return ContentService.createTextOutput(JSON.stringify({ 
      success: true, 
      totalEntries: maxSerial,
      usedTags: usedTags
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ 
      success: false, 
      error: error.message 
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doOptions(e) {
  return ContentService.createTextOutput("")
    .setMimeType(ContentService.MimeType.TEXT)
    .setHeader("Access-Control-Allow-Origin", "*")
    .setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
    .setHeader("Access-Control-Allow-Headers", "Content-Type");
}
