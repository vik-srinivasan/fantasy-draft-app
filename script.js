class FantasyDraftManager {
    constructor() {
        this.players = [];
        this.draftedPlayers = new Set();
        this.filteredPlayers = [];
        this.leagueSettings = {
            numTeams: 12,
            myPick: 1
        };
        this.draftHistory = [];
        this.currentPick = 1;
        this.currentRound = 1;
        this.sortBy = 'rank'; // 'rank' or 'adp'
        this.init();
    }

    async init() {
        await this.loadPlayers();
        this.setupEventListeners();
        this.showHomeScreen();
    }

    async loadPlayers() {
        try {
            // Load main rankings CSV
            const rankingsResponse = await fetch('FantasyPros_2025_Draft_ALL_Rankings.csv');
            if (!rankingsResponse.ok) {
                throw new Error(`HTTP error! status: ${rankingsResponse.status}`);
            }
            const rankingsText = await rankingsResponse.text();
            console.log('Rankings CSV loaded successfully, length:', rankingsText.length);
            
            // Load ADP CSV
            const adpResponse = await fetch('FantasyPros_2025_Overall_ADP_Rankings.csv');
            if (!adpResponse.ok) {
                throw new Error(`HTTP error! status: ${rankingsResponse.status}`);
            }
            const adpText = await adpResponse.text();
            console.log('ADP CSV loaded successfully, length:', adpText.length);
            
            // Parse both CSVs and merge data
            this.players = this.parseAndMergeCSVs(rankingsText, adpText);
            this.filteredPlayers = [...this.players];
            console.log('Players parsed and merged:', this.players.length);
        } catch (error) {
            console.error('Error loading CSVs:', error);
            console.log('Falling back to sample data...');
            this.players = this.getSampleData();
            this.filteredPlayers = [...this.players];
        }
    }

    parseAndMergeCSVs(rankingsText, adpText) {
        // Parse rankings CSV
        const rankingsLines = rankingsText.split('\n');
        let rankingsHeaderIndex = 0;
        for (let i = 0; i < rankingsLines.length; i++) {
            if (rankingsLines[i].trim() && rankingsLines[i].includes('RK')) {
                rankingsHeaderIndex = i;
                break;
            }
        }
        
        // Parse ADP CSV
        const adpLines = adpText.split('\n');
        let adpHeaderIndex = 0;
        for (let i = 0; i < adpLines.length; i++) {
            if (adpLines[i].trim() && adpLines[i].includes('Rank')) {
                adpHeaderIndex = i;
                break;
            }
        }
        
        // Create ADP lookup map
        const adpMap = new Map();
        for (let i = adpHeaderIndex + 1; i < adpLines.length; i++) {
            const line = adpLines[i].trim();
            if (!line) continue;
            
            const values = this.parseCSVLine(line);
            if (values.length >= 8) {
                const playerName = values[1]?.replace(/"/g, '').trim();
                const adpRank = parseFloat(values[7]?.replace(/"/g, '').trim()) || 999;
                
                if (playerName) {
                    adpMap.set(playerName, adpRank);
                }
            }
        }
        
        // Parse rankings and merge with ADP
        const players = [];
        for (let i = rankingsHeaderIndex + 1; i < rankingsLines.length; i++) {
            const line = rankingsLines[i].trim();
            if (!line) continue;
            
            const values = this.parseCSVLine(line);
            if (values.length >= 5) {
                const player = {
                    rank: parseInt(values[0]) || i - rankingsHeaderIndex,
                    tier: parseInt(values[1]) || 1,
                    name: values[2]?.replace(/"/g, '').trim() || 'Unknown Player',
                    team: values[3]?.replace(/"/g, '').trim() || 'FA',
                    position: values[4]?.replace(/"/g, '').trim() || 'N/A',
                    byeWeek: values[5]?.replace(/"/g, '').trim() || 'N/A',
                    sosSeason: values[6]?.replace(/"/g, '').trim() || 'N/A',
                    ecrVsAdp: values[7]?.replace(/"/g, '').trim() || '0',
                    adp: adpMap.get(values[2]?.replace(/"/g, '').trim()) || 999
                };
                
                if (player.name && player.name !== 'Unknown Player') {
                    players.push(player);
                }
            }
        }
        
        const uniquePlayers = players.filter((player, index, self) => 
            index === self.findIndex(p => p.name === player.name)
        );
        
        // Sort by current sort method
        this.sortPlayers(uniquePlayers);
        
        console.log('Valid players parsed and merged:', uniquePlayers.length);
        return uniquePlayers;
    }

    sortPlayers(players) {
        if (this.sortBy === 'adp') {
            players.sort((a, b) => a.adp - b.adp);
        } else {
            players.sort((a, b) => a.rank - b.rank);
        }
    }

    parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                result.push(current);
                current = '';
            } else {
                current += char;
            }
        }
        result.push(current);
        return result;
    }

    getSampleData() {
        return [
            { rank: 1, tier: 1, name: "Ja'Marr Chase", team: "CIN", position: "WR1", byeWeek: "10", sosSeason: "3 out of 5 stars", ecrVsAdp: "0", adp: 1.0 },
            { rank: 2, tier: 1, name: "Bijan Robinson", team: "ATL", position: "RB1", byeWeek: "5", sosSeason: "4 out of 5 stars", ecrVsAdp: "0", adp: 2.5 },
            { rank: 3, tier: 1, name: "Saquon Barkley", team: "PHI", position: "RB2", byeWeek: "9", sosSeason: "3 out of 5 stars", ecrVsAdp: "0", adp: 3.0 },
            { rank: 4, tier: 1, name: "CeeDee Lamb", team: "DAL", position: "WR2", byeWeek: "10", sosSeason: "2 out of 5 stars", ecrVsAdp: "+2", adp: 5.5 },
            { rank: 5, tier: 1, name: "Jahmyr Gibbs", team: "DET", position: "RB3", byeWeek: "8", sosSeason: "2 out of 5 stars", ecrVsAdp: "-1", adp: 4.0 }
        ];
    }

    setupEventListeners() {
        // Home screen events
        document.getElementById('startDraft').addEventListener('click', () => {
            this.startDraft();
        });

        // Tab navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Search and filter
        document.getElementById('searchInput').addEventListener('input', () => {
            this.filterPlayers();
        });

        document.getElementById('clearSearch').addEventListener('click', () => {
            document.getElementById('searchInput').value = '';
            this.filterPlayers();
        });

        document.getElementById('positionFilter').addEventListener('change', () => {
            this.filterPlayers();
        });

        document.getElementById('tierFilter').addEventListener('change', () => {
            this.filterPlayers();
        });

        // Sort options
        document.getElementById('rankSort').addEventListener('click', () => {
            this.setSortMethod('rank');
        });

        document.getElementById('adpSort').addEventListener('click', () => {
            this.setSortMethod('adp');
        });

        // Action buttons
        document.getElementById('resetAll').addEventListener('click', () => {
            this.resetAllDrafted();
        });

        document.getElementById('exportDrafted').addEventListener('click', () => {
            this.exportDraftedPlayers();
        });

        document.getElementById('backToHome').addEventListener('click', () => {
            this.showHomeScreen();
        });

        // Load saved data
        this.loadDraftData();
    }

    setSortMethod(method) {
        this.sortBy = method;
        
        // Update button states
        document.getElementById('rankSort').classList.toggle('active', method === 'rank');
        document.getElementById('adpSort').classList.toggle('active', method === 'adp');
        
        // Re-sort players
        this.sortPlayers(this.players);
        this.filterPlayers();
    }

    showHomeScreen() {
        document.getElementById('homeScreen').classList.add('active');
        document.getElementById('draftScreen').classList.remove('active');
        
        // Update dropdowns based on saved settings
        document.getElementById('numTeams').value = this.leagueSettings.numTeams;
        document.getElementById('myPick').value = this.leagueSettings.myPick;
    }

    startDraft() {
        // Save league settings
        this.leagueSettings.numTeams = parseInt(document.getElementById('numTeams').value);
        this.leagueSettings.myPick = parseInt(document.getElementById('myPick').value);
        
        // Reset draft state
        this.draftHistory = [];
        this.currentPick = 1;
        this.currentRound = 1;
        this.draftedPlayers.clear();
        
        // Switch to draft screen
        document.getElementById('homeScreen').classList.remove('active');
        document.getElementById('draftScreen').classList.add('active');
        
        // Initialize draft
        this.renderPlayers();
        this.updatePicksTracker();
        this.renderDraftBoard();
        
        // Save settings
        this.saveDraftData();
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}Tab`).classList.add('active');
    }

    filterPlayers() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const positionFilter = document.getElementById('positionFilter').value;
        const tierFilter = document.getElementById('tierFilter').value;

        this.filteredPlayers = this.players.filter(player => {
            const matchesSearch = player.name.toLowerCase().includes(searchTerm);
            const matchesPosition = !positionFilter || player.position.startsWith(positionFilter);
            const matchesTier = !tierFilter || player.tier.toString() === tierFilter;
            const notDrafted = !this.draftedPlayers.has(player.name);

            return matchesSearch && matchesPosition && matchesTier && notDrafted;
        });

        this.renderPlayers();
    }

    renderPlayers() {
        const playersList = document.getElementById('playersList');
        playersList.innerHTML = '';

        this.filteredPlayers.forEach(player => {
            const playerElement = this.createPlayerElement(player);
            playersList.appendChild(playerElement);
        });
    }

    createPlayerElement(player) {
        const playerDiv = document.createElement('div');
        playerDiv.className = 'player-item';
        
        const position = player.position.replace(/\d+$/, '');
        const adpText = player.adp < 999 ? `ADP: ${player.adp}` : 'ADP: N/A';
        
        playerDiv.innerHTML = `
            <div class="player-rank">${player.rank}</div>
            <div class="player-info">
                <div class="player-name">${player.name}</div>
                <div class="player-details">
                    <span class="player-position" data-position="${player.position}">${position}</span>
                    <span class="player-team">${player.team}</span>
                    <span class="player-tier" data-tier="${player.tier}">Tier ${player.tier}</span>
                    <span>Bye: ${player.byeWeek}</span>
                    <span class="player-adp">${adpText}</span>
                </div>
            </div>
            <input type="checkbox" class="draft-checkbox" data-player-name="${player.name}">
        `;

        const checkbox = playerDiv.querySelector('.draft-checkbox');
        checkbox.addEventListener('change', (e) => {
            this.draftPlayer(player, e.target.checked);
        });

        playerDiv.addEventListener('click', (e) => {
            if (e.target.type !== 'checkbox') {
                checkbox.checked = !checkbox.checked;
                this.draftPlayer(player, checkbox.checked);
            }
        });

        return playerDiv;
    }

    draftPlayer(player, isDrafted) {
        if (isDrafted) {
            this.draftedPlayers.add(player.name);
            this.draftHistory.push({
                pick: this.currentPick,
                round: this.currentRound,
                team: this.getCurrentTeam(),
                player: player
            });
            this.currentPick++;
            this.currentRound = Math.ceil(this.currentPick / this.leagueSettings.numTeams);
        } else {
            this.draftedPlayers.delete(player.name);
            // Remove from draft history
            this.draftHistory = this.draftHistory.filter(draft => draft.player.name !== player.name);
            this.recalculatePickNumbers();
        }
        
        this.saveDraftData();
        this.updatePicksTracker();
        this.renderDraftBoard();
        this.filterPlayers(); // Re-filter to remove drafted players
    }

    getCurrentTeam() {
        const pickInRound = ((this.currentPick - 1) % this.leagueSettings.numTeams) + 1;
        const isSnakeRound = this.currentRound % 2 === 0;
        
        if (isSnakeRound) {
            return this.leagueSettings.numTeams - pickInRound + 1;
        } else {
            return pickInRound;
        }
    }

    recalculatePickNumbers() {
        this.draftHistory.forEach((draft, index) => {
            draft.pick = index + 1;
            draft.round = Math.ceil(draft.pick / this.leagueSettings.numTeams);
        });
        this.currentPick = this.draftHistory.length + 1;
        this.currentRound = Math.ceil(this.currentPick / this.leagueSettings.numTeams);
    }

    updatePicksTracker() {
        const picksTracker = document.getElementById('picksTracker');
        picksTracker.innerHTML = '';

        for (let i = 0; i < 12; i++) {
            const pickNumber = this.currentPick + i;
            const round = Math.ceil(pickNumber / this.leagueSettings.numTeams);
            const pickInRound = ((pickNumber - 1) % this.leagueSettings.numTeams) + 1;
            const isSnakeRound = round % 2 === 0;
            
            let teamNumber;
            if (isSnakeRound) {
                teamNumber = this.leagueSettings.numTeams - pickInRound + 1;
            } else {
                teamNumber = pickInRound;
            }

            const isMyPick = teamNumber === this.leagueSettings.myPick;
            const isCurrentPick = i === 0;
            
            const pickBox = document.createElement('div');
            pickBox.className = `pick-box ${isMyPick ? 'my-pick' : 'other-pick'} ${isCurrentPick ? 'current-pick' : ''}`;
            pickBox.innerHTML = `
                <div>${pickNumber}</div>
                <div>Team ${teamNumber}</div>
                <div>R${round}</div>
            `;
            
            picksTracker.appendChild(pickBox);
        }
    }

    renderDraftBoard() {
        const draftBoard = document.getElementById('draftBoard');
        draftBoard.innerHTML = '';

        // Calculate grid template columns
        const numTeams = this.leagueSettings.numTeams;
        const gridTemplateColumns = `80px repeat(${numTeams}, 1fr)`;
        draftBoard.style.gridTemplateColumns = gridTemplateColumns;

        // Create header row
        const headerRow = document.createElement('div');
        headerRow.className = 'draft-board-header';
        
        // Add round label column
        const roundHeader = document.createElement('div');
        roundHeader.className = 'round-label';
        roundHeader.textContent = 'Round';
        headerRow.appendChild(roundHeader);
        
        // Add team headers
        for (let team = 1; team <= numTeams; team++) {
            const teamHeader = document.createElement('div');
            const isMyTeam = team === this.leagueSettings.myPick;
            teamHeader.className = `team-header ${isMyTeam ? 'my-team' : ''}`;
            teamHeader.textContent = isMyTeam ? 'My Team' : `Team ${team}`;
            headerRow.appendChild(teamHeader);
        }
        
        draftBoard.appendChild(headerRow);

        // Calculate max rounds needed (assuming 15 rounds for most leagues)
        const maxRounds = 15;
        
        // Create rows for each round
        for (let round = 1; round <= maxRounds; round++) {
            const row = document.createElement('div');
            row.className = 'draft-board-row';
            
            // Add round label
            const roundLabel = document.createElement('div');
            roundLabel.className = 'round-label';
            roundLabel.textContent = round;
            row.appendChild(roundLabel);
            
            // Add picks for each team in this round
            for (let team = 1; team <= numTeams; team++) {
                const pick = this.getPickForTeamAndRound(team, round);
                const pickElement = document.createElement('div');
                
                if (pick) {
                    pickElement.className = 'draft-pick';
                    const position = pick.player.position.replace(/\d+$/, '');
                    pickElement.innerHTML = `
                        <div class="pick-player-name">${pick.player.name}</div>
                        <div class="pick-position ${position}">${position}</div>
                    `;
                } else {
                    pickElement.className = 'draft-pick empty';
                    pickElement.textContent = '—';
                }
                
                row.appendChild(pickElement);
            }
            
            draftBoard.appendChild(row);
        }
    }

    getPickForTeamAndRound(team, round) {
        return this.draftHistory.find(draft => {
            const draftRound = Math.ceil(draft.pick / this.leagueSettings.numTeams);
            const pickInRound = ((draft.pick - 1) % this.leagueSettings.numTeams) + 1;
            const isSnakeRound = draftRound % 2 === 0;
            
            let draftTeam;
            if (isSnakeRound) {
                draftTeam = this.leagueSettings.numTeams - pickInRound + 1;
            } else {
                draftTeam = pickInRound;
            }
            
            return draftTeam === team && draftRound === round;
        });
    }

    resetAllDrafted() {
        if (confirm('Are you sure you want to reset all drafted players?')) {
            this.draftedPlayers.clear();
            this.draftHistory = [];
            this.currentPick = 1;
            this.currentRound = 1;
            this.saveDraftData();
            this.updatePicksTracker();
            this.renderDraftBoard();
            this.filterPlayers();
        }
    }

    exportDraftedPlayers() {
        const draftedList = Array.from(this.draftedPlayers);
        if (draftedList.length === 0) {
            alert('No players have been drafted yet.');
            return;
        }

        const csvContent = 'Player Name,Position,Team,Tier,Rank,ADP\n' + 
            draftedList.map(name => {
                const player = this.players.find(p => p.name === name);
                const adpText = player.adp < 999 ? player.adp : 'N/A';
                return `${name},${player.position},${player.team},${player.tier},${player.rank},${adpText}`;
            }).join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'drafted_players.csv';
        a.click();
        window.URL.revokeObjectURL(url);
    }

    saveDraftData() {
        const data = {
            leagueSettings: this.leagueSettings,
            draftHistory: this.draftHistory,
            currentPick: this.currentPick,
            currentRound: this.currentRound
        };
        localStorage.setItem('fantasyDraftData', JSON.stringify(data));
    }

    loadDraftData() {
        const saved = localStorage.getItem('fantasyDraftData');
        if (saved) {
            const data = JSON.parse(saved);
            this.leagueSettings = data.leagueSettings || this.leagueSettings;
            this.draftHistory = data.draftHistory || [];
            this.currentPick = data.currentPick || 1;
            this.currentRound = data.currentRound || 1;
            
            // Rebuild drafted players set
            this.draftedPlayers.clear();
            this.draftHistory.forEach(draft => {
                this.draftedPlayers.add(draft.player.name);
            });
        }
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new FantasyDraftManager();
});
