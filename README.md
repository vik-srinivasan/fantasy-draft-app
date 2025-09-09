# Fantasy Draft Manager

A modern, feature-rich web application for managing fantasy football drafts with FantasyPros rankings and ADP data.

<img width="913" height="877" alt="Screenshot 2025-09-09 at 6 03 53 PM" src="https://github.com/user-attachments/assets/a4f5e1ef-fdb4-4642-878f-53207c52143a" />
<img width="917" height="816" alt="Screenshot 2025-09-09 at 6 04 06 PM" src="https://github.com/user-attachments/assets/0574c4fd-a7d6-4e62-9a12-ee5beb05af6e" />

## 🏈 Features

### **Core Functionality**
- **Snake Draft Management** - Automatic pick order calculation with proper snake draft logic
- **Dual Data Sources** - FantasyPros expert rankings + Average Draft Position (ADP) data
- **Smart Sorting** - Sort players by expert rankings or market consensus (ADP)
- **Real-time Tracking** - Live draft progress with current pick highlighting
- **Future Picks Preview** - See next 12 picks with your picks highlighted in green

### **Visual Features**
- **Color-coded Positions** - QB (Blue), RB (Purple), WR (Green), TE (Orange)
- **Tier Visualization** - Color-coded tiers for easy value identification
- **Grid Draft Board** - Professional spreadsheet-style draft board
- **Compact Design** - More players visible with optimized row heights
- **Responsive Layout** - Works on desktop, tablet, and mobile

### **Draft Management**
- **League Settings** - Configure 8-16 teams and your draft position
- **Player Search & Filter** - Find players by name, position, or tier
- **Draft History** - Complete record of all picks with team assignments
- **Data Persistence** - Draft progress saved automatically in browser
- **Export Functionality** - Download your draft results as CSV

## 🚀 Quick Start

### **Option 1: Python Server (Recommended)**

1. **Start the server:**
   ```bash
   # Mac/Linux
   ./start_server.sh
   
   # Windows
   start_server.bat
   
   # Manual
   python3 server.py
   ```

2. **Open your browser** and go to: `http://localhost:8000`

3. **Set up your league** and start drafting!

### **Option 2: Direct File Opening (Limited)**
- Double-click `index.html` (only shows sample data due to browser security)

## 📁 File Structure

```
fantasy-draft-app/
├── index.html                              # Main application
├── styles.css                              # Styling and responsive design
├── script.js                               # Application logic
├── server.py                               # Python HTTP server
├── start_server.sh                         # Mac/Linux startup script
├── start_server.bat                        # Windows startup script
├── FantasyPros_2025_Draft_ALL_Rankings.csv # Expert rankings data
├── FantasyPros_2025_Overall_ADP_Rankings.csv # ADP data
└── README.md                               # This file
```

## 🎯 How to Use

### **1. League Setup**
- Choose number of teams (8-16)
- Select your draft position
- Click "Start Draft"

### **2. Drafting Players**
- **Available Players Tab**: Browse and draft players
- **Sort Options**: Toggle between expert rankings and ADP
- **Search & Filter**: Find specific players or positions
- **Draft Players**: Click checkbox or player row to draft

### **3. Track Progress**
- **Future Picks**: See next 12 picks with current pick in red
- **Draft Board Tab**: View complete draft in grid format
- **Your Picks**: Highlighted in green throughout the app

### **4. Export Results**
- Click "Export Drafted Players" to download CSV
- Includes player name, position, team, tier, rank, and ADP

## 🛠️ Technical Details

### **Data Sources**
- **FantasyPros Rankings**: Expert consensus rankings with tiers
- **ADP Data**: Average draft position from multiple platforms
- **Smart Merging**: Automatic player matching by name

### **Browser Compatibility**
- Chrome, Firefox, Safari, Edge
- Modern browsers with ES6+ support
- Local storage for data persistence

### **Performance**
- Optimized CSV parsing
- Efficient DOM updates
- Responsive design for all screen sizes

## 🔧 Customization

### **Adding New Data Sources**
1. Add CSV file to project directory
2. Update `loadPlayers()` method in `script.js`
3. Modify parsing logic for new format

### **Styling Changes**
- Edit `styles.css` for visual modifications
- Color schemes defined in CSS variables
- Responsive breakpoints at 768px

### **Feature Extensions**
- Add more sorting options in `setSortMethod()`
- Extend draft board with additional columns
- Add team name customization

## 🐛 Troubleshooting

### **Common Issues**

**"Only seeing sample data"**
- Solution: Use Python server (Option 1 above)

**"CSV not loading"**
- Check file names match exactly
- Ensure CSV files are in same directory as HTML

**"Server won't start"**
- Install Python 3.x
- Check if port 8000 is available
- Try different port: `python3 server.py --port 8001`

**"Draft progress lost"**
- Data saves automatically in browser localStorage
- Clear browser data will reset progress

### **Browser Console**
- Open Developer Tools (F12)
- Check Console tab for error messages
- Look for CSV loading confirmations

## 📊 Data Format

### **Rankings CSV Expected Format**
```csv
"RK",TIERS,"PLAYER NAME",TEAM,"POS","BYE WEEK","SOS SEASON","ECR VS. ADP"
"1",1,"Ja'Marr Chase",CIN,"WR1","10","3 out of 5 stars","0"
```

### **ADP CSV Expected Format**
```csv
"Rank","Player","Team","Bye","POS","Sleeper","RTSports","AVG","Real-Time (?)"
"1","Ja'Marr Chase","CIN","10","WR1","1","1","1.0","1"
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature-name`
3. Make changes and test thoroughly
4. Commit changes: `git commit -m "Add feature"`
5. Push to branch: `git push origin feature-name`
6. Submit pull request

## 📝 License

This project is open source and available under the MIT License.

## 🆘 Support

For issues or questions:
1. Check troubleshooting section above
2. Review browser console for errors
3. Ensure all files are present and properly named
4. Verify Python server is running correctly

---

**Happy Drafting!** 🏈✨
