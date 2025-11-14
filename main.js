// TipTracker Pro - Main JavaScript File
// Comprehensive tip management system with interactive features

class TipTracker {
    constructor() {
        this.workers = [];
        this.tips = [];
        this.currentEditingWorker = null;
        this.charts = {};
        
        this.init();
    }

    init() {
        this.loadData();
        this.initializeEventListeners();
        this.initializeAnimations();
        this.initializeParticles();
        this.renderCurrentPage();
        this.setTodayDate();
    }

    // Data Management
    loadData() {
        const savedWorkers = localStorage.getItem('tiptracker_workers');
        const savedTips = localStorage.getItem('tiptracker_tips');
        
        if (savedWorkers) {
            this.workers = JSON.parse(savedWorkers);
        } else {
            this.workers = this.generateSampleWorkers();
            this.saveWorkers();
        }
        
        if (savedTips) {
            this.tips = JSON.parse(savedTips);
        } else {
            this.tips = this.generateSampleTips();
            this.saveTips();
        }
    }

    saveWorkers() {
        localStorage.setItem('tiptracker_workers', JSON.stringify(this.workers));
    }

    saveTips() {
        localStorage.setItem('tiptracker_tips', JSON.stringify(this.tips));
    }

    generateSampleWorkers() {
        return [
            {
                id: 'w1',
                name: 'Sarah Johnson',
                role: 'server',
                photo: 'https://kimi-web-img.moonshot.cn/img/media.gettyimages.com/4aacd4a7def3463f9473196891cd78a0d30c28f9.jpg',
                hireDate: '2024-01-15',
                email: 'sarah.johnson@restaurant.com',
                phone: '(555) 123-4567',
                isActive: true,
                totalTips: 1250.50
            },
            {
                id: 'w2',
                name: 'Mike Chen',
                role: 'bartender',
                photo: 'https://kimi-web-img.moonshot.cn/img/www.eventfotograf-frankfurt.com/1876880be95f2ef318ca017030eb6fd9107a9206.jpg',
                hireDate: '2024-02-01',
                email: 'mike.chen@restaurant.com',
                phone: '(555) 234-5678',
                isActive: true,
                totalTips: 980.75
            },
            {
                id: 'w3',
                name: 'Emma Rodriguez',
                role: 'server',
                photo: 'https://kimi-web-img.moonshot.cn/img/www.bottleneckmgmt.com/16405f1a0f74241eb55eaff0792a923f2cef1577.jpg',
                hireDate: '2024-01-20',
                email: 'emma.rodriguez@restaurant.com',
                phone: '(555) 345-6789',
                isActive: true,
                totalTips: 1100.25
            },
            {
                id: 'w4',
                name: 'David Kim',
                role: 'cook',
                photo: 'https://kimi-web-img.moonshot.cn/img/media.licdn.com/f98aae648e7b10be08a062fe1ca1b8bc330c3522',
                hireDate: '2023-12-10',
                email: 'david.kim@restaurant.com',
                phone: '(555) 456-7890',
                isActive: true,
                totalTips: 750.00
            },
            {
                id: 'w5',
                name: 'Lisa Thompson',
                role: 'host',
                photo: 'https://kimi-web-img.moonshot.cn/img/www.restroworks.com/6b947996f671437af3a68f575ff5f7c643524dce.webp',
                hireDate: '2024-03-01',
                email: 'lisa.thompson@restaurant.com',
                phone: '(555) 567-8901',
                isActive: true,
                totalTips: 650.50
            },
            {
                id: 'w6',
                name: 'Carlos Martinez',
                role: 'bartender',
                photo: 'https://kimi-web-img.moonshot.cn/img/www.flipdish.com/ba5a5919ca713e01da03dfeb8b2e704130fdbc7f.jpg',
                hireDate: '2024-01-05',
                email: 'carlos.martinez@restaurant.com',
                phone: '(555) 678-9012',
                isActive: true,
                totalTips: 1150.80
            }
        ];
    }

    generateSampleTips() {
        const sampleTips = [];
        const today = new Date();
        
        for (let i = 0; i < 30; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            
            const amount = Math.floor(Math.random() * 200) + 50; // $50-$250
            const workers = this.workers.slice(0, Math.floor(Math.random() * 4) + 2); // 2-6 workers
            
            sampleTips.push({
                id: `t${i + 1}`,
                date: date.toISOString().split('T')[0],
                amount: amount,
                distributionMethod: ['equal', 'percentage', 'manual'][Math.floor(Math.random() * 3)],
                recipients: workers.map(w => w.id),
                distributedAmounts: this.calculateDistribution(amount, workers.map(w => w.id), 'equal')
            });
        }
        
        return sampleTips;
    }

    // Event Listeners
    initializeEventListeners() {
        // Navigation
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-method]')) {
                this.handleDistributionMethod(e.target);
            }
            if (e.target.matches('.quick-amount')) {
                this.handleQuickAmount(e.target);
            }
            if (e.target.matches('#distribute-tips')) {
                this.handleDistributeTips();
            }
            if (e.target.matches('.worker-select')) {
                this.handleWorkerSelection();
            }
            if (e.target.matches('#add-worker-btn')) {
                this.showWorkerModal();
            }
            if (e.target.matches('#close-modal') || e.target.matches('#cancel-btn')) {
                this.hideWorkerModal();
            }
            if (e.target.matches('#close-success-modal')) {
                this.hideSuccessModal();
            }
            if (e.target.matches('.filter-btn')) {
                this.handleWorkerFilter(e.target);
            }
            if (e.target.matches('.date-range-btn')) {
                this.handleDateRange(e.target);
            }
            if (e.target.matches('.export-btn')) {
                this.handleExport(e.target);
            }
            if (e.target.matches('.chart-type-btn')) {
                this.handleChartTypeChange(e.target);
            }
        });

        // Form submissions
        document.addEventListener('submit', (e) => {
            if (e.target.matches('#worker-form')) {
                e.preventDefault();
                this.handleWorkerSubmit();
            }
        });

        // Input changes
        document.addEventListener('input', (e) => {
            if (e.target.matches('#tip-amount')) {
                this.updateDistributionPreview();
            }
            if (e.target.matches('#worker-search')) {
                this.filterWorkers(e.target.value);
            }
            if (e.target.matches('#start-date') || e.target.matches('#end-date')) {
                this.updateReports();
            }
        });

        // Modal close on outside click
        document.addEventListener('click', (e) => {
            if (e.target.matches('#worker-modal') || e.target.matches('#delete-modal')) {
                this.hideWorkerModal();
                this.hideDeleteModal();
            }
        });
    }

    // Page Rendering
    renderCurrentPage() {
        const path = window.location.pathname;
        
        if (path.includes('workers.html')) {
            this.renderWorkersPage();
        } else if (path.includes('reports.html')) {
            this.renderReportsPage();
        } else {
            this.renderDashboard();
        }
    }

    renderDashboard() {
        this.renderWorkerList();
        this.updateDashboardStats();
        this.updateRecentTransactions();
        this.initializeDistributionMethods();
    }

    renderWorkerList() {
        const container = document.getElementById('worker-list');
        if (!container) return;

        container.innerHTML = '';
        
        this.workers.filter(w => w.isActive).forEach(worker => {
            const workerCard = document.createElement('div');
            workerCard.className = 'worker-card p-3 rounded-lg border border-gray-200 cursor-pointer';
            workerCard.innerHTML = `
                <div class="flex items-center space-x-3">
                    <input type="checkbox" class="worker-select rounded text-amber-600" data-worker-id="${worker.id}">
                    <img src="${worker.photo}" alt="${worker.name}" class="w-10 h-10 rounded-full object-cover">
                    <div class="flex-1">
                        <div class="font-medium text-slate-800 text-sm">${worker.name}</div>
                        <div class="text-slate-500 text-xs capitalize">${worker.role}</div>
                    </div>
                    <div class="text-right">
                        <div class="mono text-sm font-medium text-slate-800">$${worker.totalTips.toFixed(2)}</div>
                    </div>
                </div>
            `;
            container.appendChild(workerCard);
        });
    }

    updateDashboardStats() {
        const today = new Date().toISOString().split('T')[0];
        const thisWeek = this.getThisWeekTips();
        
        // Today's stats
        const todayTips = this.tips.filter(t => t.date === today);
        const todayTotal = todayTips.reduce((sum, t) => sum + t.amount, 0);
        const todayCount = todayTips.length;
        const activeWorkers = this.workers.filter(w => w.isActive).length;
        
        this.updateElement('today-total', `$${todayTotal.toFixed(2)}`);
        this.updateElement('today-count', todayCount.toString());
        this.updateElement('active-workers', activeWorkers.toString());
        
        // Week stats
        const weekTotal = thisWeek.reduce((sum, t) => sum + t.amount, 0);
        const weekAverage = thisWeek.length > 0 ? weekTotal / thisWeek.length : 0;
        
        this.updateElement('week-total', `$${weekTotal.toFixed(2)}`);
        this.updateElement('week-average', `$${weekAverage.toFixed(2)}`);
    }

    updateRecentTransactions() {
        const container = document.getElementById('recent-transactions');
        if (!container) return;

        const recentTips = this.tips
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 5);

        if (recentTips.length === 0) {
            container.innerHTML = '<div class="text-center text-slate-500 py-4">No recent transactions</div>';
            return;
        }

        container.innerHTML = recentTips.map(tip => {
            const workerNames = tip.recipients.map(id => {
                const worker = this.workers.find(w => w.id === id);
                return worker ? worker.name.split(' ')[0] : 'Unknown';
            }).join(', ');

            return `
                <div class="flex justify-between items-center py-2">
                    <div>
                        <div class="font-medium text-slate-800 text-sm">$${tip.amount.toFixed(2)}</div>
                        <div class="text-slate-500 text-xs">${workerNames}</div>
                    </div>
                    <div class="text-right">
                        <div class="text-slate-600 text-xs">${this.formatDate(tip.date)}</div>
                        <div class="text-slate-500 text-xs capitalize">${tip.distributionMethod}</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Distribution Logic
    initializeDistributionMethods() {
        const buttons = document.querySelectorAll('.distribution-btn');
        buttons.forEach(btn => btn.classList.remove('active'));
        if (buttons.length > 0) {
            buttons[0].classList.add('active');
        }
    }

    handleDistributionMethod(button) {
        document.querySelectorAll('.distribution-btn').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        this.updateDistributionPreview();
    }

    handleQuickAmount(button) {
        const amount = button.dataset.amount;
        const input = document.getElementById('tip-amount');
        if (input) {
            input.value = amount;
            this.updateDistributionPreview();
        }
    }

    updateDistributionPreview() {
        const amount = parseFloat(document.getElementById('tip-amount')?.value || 0);
        const selectedWorkers = Array.from(document.querySelectorAll('.worker-select:checked'))
            .map(cb => cb.dataset.workerId);
        const method = document.querySelector('.distribution-btn.active')?.dataset.method || 'equal';
        
        const container = document.getElementById('distribution-preview');
        if (!container || selectedWorkers.length === 0 || amount === 0) {
            if (container) {
                container.innerHTML = '<div class="text-center text-slate-500 py-4">Select workers and enter amount to see preview</div>';
            }
            return;
        }

        const distribution = this.calculateDistribution(amount, selectedWorkers, method);
        
        container.innerHTML = Object.entries(distribution).map(([workerId, amount]) => {
            const worker = this.workers.find(w => w.id === workerId);
            return `
                <div class="flex justify-between items-center">
                    <span class="text-slate-700">${worker?.name || 'Unknown'}</span>
                    <span class="mono font-medium text-slate-800">$${amount.toFixed(2)}</span>
                </div>
            `;
        }).join('');
    }

    calculateDistribution(totalAmount, workerIds, method) {
        const distribution = {};
        
        switch (method) {
            case 'equal':
                const equalAmount = totalAmount / workerIds.length;
                workerIds.forEach(id => distribution[id] = equalAmount);
                break;
                
            case 'percentage':
                // Role-based distribution: Servers 30%, Bartenders 25%, Cooks 20%, Hosts 15%, Others 10%
                const roleWeights = {
                    server: 0.30,
                    bartender: 0.25,
                    cook: 0.20,
                    host: 0.15,
                    manager: 0.10,
                    busser: 0.10,
                    dishwasher: 0.10
                };
                
                const totalWeight = workerIds.reduce((sum, id) => {
                    const worker = this.workers.find(w => w.id === id);
                    return sum + (roleWeights[worker?.role] || 0.10);
                }, 0);
                
                workerIds.forEach(id => {
                    const worker = this.workers.find(w => w.id === id);
                    const weight = roleWeights[worker?.role] || 0.10;
                    distribution[id] = (weight / totalWeight) * totalAmount;
                });
                break;
                
            case 'manual':
                // For now, same as equal - could be enhanced with custom percentages
                const manualAmount = totalAmount / workerIds.length;
                workerIds.forEach(id => distribution[id] = manualAmount);
                break;
        }
        
        return distribution;
    }

    handleDistributeTips() {
        const amount = parseFloat(document.getElementById('tip-amount')?.value || 0);
        const date = document.getElementById('tip-date')?.value;
        const selectedWorkers = Array.from(document.querySelectorAll('.worker-select:checked'))
            .map(cb => cb.dataset.workerId);
        const method = document.querySelector('.distribution-btn.active')?.dataset.method || 'equal';
        
        if (amount <= 0 || !date || selectedWorkers.length === 0) {
            alert('Please fill in all fields and select at least one worker');
            return;
        }

        const distribution = this.calculateDistribution(amount, selectedWorkers, method);
        
        // Create tip record
        const tipRecord = {
            id: `t${Date.now()}`,
            date: date,
            amount: amount,
            distributionMethod: method,
            recipients: selectedWorkers,
            distributedAmounts: distribution
        };
        
        this.tips.push(tipRecord);
        
        // Update worker totals
        selectedWorkers.forEach(workerId => {
            const worker = this.workers.find(w => w.id === workerId);
            if (worker) {
                worker.totalTips += distribution[workerId];
            }
        });
        
        this.saveTips();
        this.saveWorkers();
        
        // Reset form
        document.getElementById('tip-amount').value = '';
        document.querySelectorAll('.worker-select').forEach(cb => cb.checked = false);
        this.updateSelectedCount();
        this.updateDistributionPreview();
        this.updateDashboardStats();
        this.updateRecentTransactions();
        
        this.showSuccessModal();
    }

    // Worker Management
    renderWorkersPage() {
        this.renderWorkersGrid();
        this.updateWorkersStats();
    }

    renderWorkersGrid() {
        const container = document.getElementById('workers-grid');
        if (!container) return;

        const filteredWorkers = this.getFilteredWorkers();
        
        if (filteredWorkers.length === 0) {
            container.innerHTML = '';
            document.getElementById('empty-state')?.classList.remove('hidden');
            return;
        }
        
        document.getElementById('empty-state')?.classList.add('hidden');
        
        container.innerHTML = filteredWorkers.map(worker => `
            <div class="worker-card glass rounded-2xl p-6 card-hover">
                <div class="text-center mb-4">
                    <img src="${worker.photo}" alt="${worker.name}" class="w-20 h-20 rounded-full object-cover mx-auto mb-3">
                    <h3 class="font-semibold text-slate-800">${worker.name}</h3>
                    <span class="role-badge text-white text-xs px-2 py-1 rounded-full capitalize">${worker.role}</span>
                </div>
                
                <div class="space-y-2 text-sm">
                    <div class="flex justify-between">
                        <span class="text-slate-600">Total Tips:</span>
                        <span class="mono font-medium text-slate-800">$${worker.totalTips.toFixed(2)}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-slate-600">Hire Date:</span>
                        <span class="text-slate-800">${this.formatDate(worker.hireDate)}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-slate-600">Status:</span>
                        <span class="status-${worker.isActive ? 'active' : 'inactive'} text-white text-xs px-2 py-1 rounded-full">
                            ${worker.isActive ? 'Active' : 'Inactive'}
                        </span>
                    </div>
                </div>
                
                <div class="flex space-x-2 mt-4">
                    <button class="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-3 rounded-lg text-sm transition-colors" onclick="tipTracker.editWorker('${worker.id}')">
                        Edit
                    </button>
                    <button class="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-3 rounded-lg text-sm transition-colors" onclick="tipTracker.confirmDeleteWorker('${worker.id}')">
                        Delete
                    </button>
                </div>
            </div>
        `).join('');
    }

    getFilteredWorkers() {
        const searchTerm = document.getElementById('worker-search')?.value.toLowerCase() || '';
        const activeFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
        
        return this.workers.filter(worker => {
            const matchesSearch = worker.name.toLowerCase().includes(searchTerm) ||
                                worker.role.toLowerCase().includes(searchTerm);
            const matchesFilter = activeFilter === 'all' || worker.role === activeFilter;
            return matchesSearch && matchesFilter;
        });
    }

    handleWorkerFilter(button) {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        this.renderWorkersGrid();
    }

    filterWorkers(searchTerm) {
        this.renderWorkersGrid();
    }

    showWorkerModal(worker = null) {
        const modal = document.getElementById('worker-modal');
        const title = document.getElementById('modal-title');
        const form = document.getElementById('worker-form');
        
        this.currentEditingWorker = worker;
        
        if (worker) {
            title.textContent = 'Edit Worker';
            this.populateWorkerForm(worker);
        } else {
            title.textContent = 'Add New Worker';
            form.reset();
            this.clearPhotoPreview();
        }
        
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }

    hideWorkerModal() {
        const modal = document.getElementById('worker-modal');
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        this.currentEditingWorker = null;
    }

    populateWorkerForm(worker) {
        document.getElementById('worker-name').value = worker.name;
        document.getElementById('worker-role').value = worker.role;
        document.getElementById('hire-date').value = worker.hireDate;
        document.getElementById('worker-email').value = worker.email || '';
        document.getElementById('worker-phone').value = worker.phone || '';
        
        if (worker.photo) {
            this.setPhotoPreview(worker.photo);
        }
    }

    clearPhotoPreview() {
        const preview = document.getElementById('photo-preview');
        const placeholder = document.getElementById('photo-placeholder');
        preview.classList.add('hidden');
        placeholder.classList.remove('hidden');
    }

    setPhotoPreview(photoUrl) {
        const preview = document.getElementById('photo-preview');
        const placeholder = document.getElementById('photo-placeholder');
        preview.src = photoUrl;
        preview.classList.remove('hidden');
        placeholder.classList.add('hidden');
    }

    handleWorkerSubmit() {
        const formData = {
            name: document.getElementById('worker-name').value,
            role: document.getElementById('worker-role').value,
            hireDate: document.getElementById('hire-date').value,
            email: document.getElementById('worker-email').value,
            phone: document.getElementById('worker-phone').value,
            photo: document.getElementById('photo-preview').src || this.getDefaultWorkerPhoto()
        };

        if (this.currentEditingWorker) {
            // Update existing worker
            Object.assign(this.currentEditingWorker, formData);
        } else {
            // Add new worker
            const newWorker = {
                id: `w${Date.now()}`,
                ...formData,
                isActive: true,
                totalTips: 0
            };
            this.workers.push(newWorker);
        }

        this.saveWorkers();
        this.hideWorkerModal();
        this.renderCurrentPage();
    }

    getDefaultWorkerPhoto() {
        // Return a default avatar or generated photo
        return 'https://kimi-web-img.moonshot.cn/img/assets.promptbase.com/bd3d31c1c64267c9a053bc34a30286d893717f46.webp';
    }

    editWorker(workerId) {
        const worker = this.workers.find(w => w.id === workerId);
        if (worker) {
            this.showWorkerModal(worker);
        }
    }

    confirmDeleteWorker(workerId) {
        this.workerToDelete = workerId;
        const modal = document.getElementById('delete-modal');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }

    hideDeleteModal() {
        const modal = document.getElementById('delete-modal');
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        this.workerToDelete = null;
    }

    // Reports and Analytics
    renderReportsPage() {
        this.initializeDateRange();
        this.updateReportsStats();
        this.renderCharts();
        this.renderTipsTable();
    }

    initializeDateRange() {
        const today = new Date();
        const thirtyDaysAgo = new Date(today);
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        const startDateInput = document.getElementById('start-date');
        const endDateInput = document.getElementById('end-date');
        
        if (startDateInput && endDateInput) {
            startDateInput.value = thirtyDaysAgo.toISOString().split('T')[0];
            endDateInput.value = today.toISOString().split('T')[0];
        }
    }

    updateReports() {
        this.updateReportsStats();
        this.updateCharts();
        this.renderTipsTable();
    }

    updateReportsStats() {
        const startDate = document.getElementById('start-date')?.value;
        const endDate = document.getElementById('end-date')?.value;
        
        const filteredTips = this.tips.filter(tip => {
            return (!startDate || tip.date >= startDate) && 
                   (!endDate || tip.date <= endDate);
        });

        const totalTips = filteredTips.reduce((sum, tip) => sum + tip.amount, 0);
        const avgDaily = filteredTips.length > 0 ? totalTips / filteredTips.length : 0;
        const totalWorkers = this.workers.filter(w => w.isActive).length;
        const totalDistributions = filteredTips.length;

        this.updateElement('total-tips-stat', `$${totalTips.toFixed(2)}`);
        this.updateElement('avg-daily-stat', `$${avgDaily.toFixed(2)}`);
        this.updateElement('total-workers-stat', totalWorkers.toString());
        this.updateElement('total-distributions-stat', totalDistributions.toString());
    }

    renderCharts() {
        this.renderTipsTimeChart();
        this.renderWorkerPerformanceChart();
        this.renderRoleDistributionChart();
        this.renderDistributionMethodChart();
    }

    renderTipsTimeChart() {
        const container = document.getElementById('tips-time-chart');
        if (!container) return;

        const chart = echarts.init(container);
        const startDate = document.getElementById('start-date')?.value;
        const endDate = document.getElementById('end-date')?.value;
        
        const filteredTips = this.tips.filter(tip => {
            return (!startDate || tip.date >= startDate) && 
                   (!endDate || tip.date <= endDate);
        });

        const dailyTips = {};
        filteredTips.forEach(tip => {
            dailyTips[tip.date] = (dailyTips[tip.date] || 0) + tip.amount;
        });

        const dates = Object.keys(dailyTips).sort();
        const amounts = dates.map(date => dailyTips[date]);

        const option = {
            tooltip: {
                trigger: 'axis',
                formatter: function(params) {
                    return `${params[0].axisValue}<br/>Tips: $${params[0].value.toFixed(2)}`;
                }
            },
            xAxis: {
                type: 'category',
                data: dates.map(date => this.formatDate(date)),
                axisLabel: {
                    rotate: 45
                }
            },
            yAxis: {
                type: 'value',
                axisLabel: {
                    formatter: '${value}'
                }
            },
            series: [{
                data: amounts,
                type: 'line',
                smooth: true,
                lineStyle: {
                    color: '#f59e0b'
                },
                itemStyle: {
                    color: '#f59e0b'
                },
                areaStyle: {
                    color: {
                        type: 'linear',
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [{
                            offset: 0, color: 'rgba(245, 158, 11, 0.3)'
                        }, {
                            offset: 1, color: 'rgba(245, 158, 11, 0.1)'
                        }]
                    }
                }
            }]
        };

        chart.setOption(option);
        this.charts.tipsTime = chart;
    }

    renderWorkerPerformanceChart() {
        const container = document.getElementById('worker-performance-chart');
        if (!container) return;

        const chart = echarts.init(container);
        
        const workerTips = {};
        this.workers.forEach(worker => {
            workerTips[worker.name] = worker.totalTips;
        });

        const workers = Object.keys(workerTips).sort((a, b) => workerTips[b] - workerTips[a]);
        const amounts = workers.map(name => workerTips[name]);

        const option = {
            tooltip: {
                trigger: 'axis',
                formatter: function(params) {
                    return `${params[0].axisValue}<br/>Total Tips: $${params[0].value.toFixed(2)}`;
                }
            },
            xAxis: {
                type: 'category',
                data: workers,
                axisLabel: {
                    rotate: 45
                }
            },
            yAxis: {
                type: 'value',
                axisLabel: {
                    formatter: '${value}'
                }
            },
            series: [{
                data: amounts,
                type: 'bar',
                itemStyle: {
                    color: '#10b981'
                }
            }]
        };

        chart.setOption(option);
        this.charts.workerPerformance = chart;
    }

    renderRoleDistributionChart() {
        const container = document.getElementById('role-distribution-chart');
        if (!container) return;

        const chart = echarts.init(container);
        
        const roleTips = {};
        this.workers.forEach(worker => {
            if (!roleTips[worker.role]) {
                roleTips[worker.role] = 0;
            }
            roleTips[worker.role] += worker.totalTips;
        });

        const data = Object.entries(roleTips).map(([role, amount]) => ({
            name: role.charAt(0).toUpperCase() + role.slice(1),
            value: amount
        }));

        const option = {
            tooltip: {
                trigger: 'item',
                formatter: '{a} <br/>{b}: ${c} ({d}%)'
            },
            series: [{
                name: 'Tips by Role',
                type: 'pie',
                radius: '70%',
                data: data,
                itemStyle: {
                    emphasis: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                }
            }]
        };

        chart.setOption(option);
        this.charts.roleDistribution = chart;
    }

    renderDistributionMethodChart() {
        const container = document.getElementById('distribution-method-chart');
        if (!container) return;

        const chart = echarts.init(container);
        
        const methodCounts = {};
        this.tips.forEach(tip => {
            methodCounts[tip.distributionMethod] = (methodCounts[tip.distributionMethod] || 0) + 1;
        });

        const data = Object.entries(methodCounts).map(([method, count]) => ({
            name: method.charAt(0).toUpperCase() + method.slice(1),
            value: count
        }));

        const option = {
            tooltip: {
                trigger: 'item',
                formatter: '{a} <br/>{b}: {c} times ({d}%)'
            },
            series: [{
                name: 'Distribution Methods',
                type: 'pie',
                radius: ['40%', '70%'],
                data: data,
                itemStyle: {
                    emphasis: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                }
            }]
        };

        chart.setOption(option);
        this.charts.distributionMethod = chart;
    }

    renderTipsTable() {
        const tbody = document.getElementById('tips-table-body');
        if (!tbody) return;

        const startDate = document.getElementById('start-date')?.value;
        const endDate = document.getElementById('end-date')?.value;
        
        const filteredTips = this.tips.filter(tip => {
            return (!startDate || tip.date >= startDate) && 
                   (!endDate || tip.date <= endDate);
        });

        if (filteredTips.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center py-8 text-slate-500">No data available for the selected date range</td></tr>';
            return;
        }

        tbody.innerHTML = filteredTips.map(tip => {
            const workers = tip.recipients.map(id => {
                const worker = this.workers.find(w => w.id === id);
                return worker || { name: 'Unknown', role: 'unknown' };
            });

            return workers.map(worker => `
                <tr class="border-b border-gray-100 hover:bg-gray-50">
                    <td class="py-3 px-4">${this.formatDate(tip.date)}</td>
                    <td class="py-3 px-4">${worker.name}</td>
                    <td class="py-3 px-4 capitalize">${worker.role}</td>
                    <td class="py-3 px-4 mono">$${tip.distributedAmounts[worker.id]?.toFixed(2) || '0.00'}</td>
                    <td class="py-3 px-4 capitalize">${tip.distributionMethod}</td>
                </tr>
            `).join('');
        }).join('');
    }

    updateCharts() {
        this.renderTipsTimeChart();
        this.renderWorkerPerformanceChart();
        this.renderRoleDistributionChart();
        this.renderDistributionMethodChart();
    }

    // Utility Functions
    setTodayDate() {
        const dateInput = document.getElementById('tip-date');
        if (dateInput) {
            dateInput.value = new Date().toISOString().split('T')[0];
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
        });
    }

    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }

    getThisWeekTips() {
        const today = new Date();
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        weekStart.setHours(0, 0, 0, 0);
        
        return this.tips.filter(tip => {
            const tipDate = new Date(tip.date);
            return tipDate >= weekStart;
        });
    }

    handleWorkerSelection() {
        this.updateSelectedCount();
        this.updateDistributionPreview();
    }

    updateSelectedCount() {
        const count = document.querySelectorAll('.worker-select:checked').length;
        const element = document.getElementById('selected-count');
        if (element) {
            element.textContent = count;
        }
    }

    // Export and Print Functions
    handleExport(button) {
        if (button.id === 'export-csv') {
            this.exportToCSV();
        } else if (button.id === 'print-report') {
            window.print();
        }
    }

    exportToCSV() {
        const startDate = document.getElementById('start-date')?.value;
        const endDate = document.getElementById('end-date')?.value;
        
        const filteredTips = this.tips.filter(tip => {
            return (!startDate || tip.date >= startDate) && 
                   (!endDate || tip.date <= endDate);
        });

        let csvContent = 'Date,Worker,Role,Amount,Method\n';
        
        filteredTips.forEach(tip => {
            tip.recipients.forEach(workerId => {
                const worker = this.workers.find(w => w.id === workerId);
                if (worker) {
                    csvContent += `${tip.date},${worker.name},${worker.role},${tip.distributedAmounts[workerId]?.toFixed(2) || '0.00'},${tip.distributionMethod}\n`;
                }
            });
        });

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tip-report-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    }

    // Modal Functions
    showSuccessModal() {
        const modal = document.getElementById('success-modal');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }

    hideSuccessModal() {
        const modal = document.getElementById('success-modal');
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }

    // Date Range Handling
    handleDateRange(button) {
        const range = parseInt(button.dataset.range);
        const today = new Date();
        const startDate = new Date(today);
        startDate.setDate(today.getDate() - range);
        
        document.getElementById('start-date').value = startDate.toISOString().split('T')[0];
        document.getElementById('end-date').value = today.toISOString().split('T')[0];
        
        this.updateReports();
    }

    // Chart Type Change
    handleChartTypeChange(button) {
        const chartType = button.dataset.chart;
        const targetChart = button.dataset.target;
        
        // Update button states
        button.parentElement.querySelectorAll('.chart-type-btn').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Update chart type (simplified - would need more complex logic for real chart type changes)
        console.log(`Changing ${targetChart} to ${chartType} type`);
    }

    // Animation and Effects
    initializeAnimations() {
        // Animate cards on page load
        anime({
            targets: '.card-hover',
            opacity: [0, 1],
            translateY: [20, 0],
            delay: anime.stagger(100),
            duration: 600,
            easing: 'easeOutQuart'
        });

        // Animate statistics
        anime({
            targets: '.stat-card',
            scale: [0.9, 1],
            opacity: [0, 1],
            delay: anime.stagger(150),
            duration: 800,
            easing: 'easeOutElastic(1, .8)'
        });
    }

    initializeParticles() {
        const canvas = document.getElementById('particles-canvas');
        if (!canvas) return;

        // Simple particle system using canvas
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const particles = [];
        const particleCount = 50;

        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 2 + 1,
                opacity: Math.random() * 0.5 + 0.1
            });
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            particles.forEach(particle => {
                particle.x += particle.vx;
                particle.y += particle.vy;
                
                if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
                if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;
                
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(245, 158, 11, ${particle.opacity})`;
                ctx.fill();
            });
            
            requestAnimationFrame(animate);
        }
        
        animate();

        // Resize handler
        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });
    }
}

// Initialize the application
const tipTracker = new TipTracker();

// Make it globally available for onclick handlers
window.tipTracker = tipTracker;