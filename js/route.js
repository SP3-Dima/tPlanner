window.editingActivityId = null;

function loadActivities() {
    if (!window.currentTripData) return;
    
    fetch('../api/activities.php?trip_id=' + window.currentTripData.id)
    .then(function(res) { return res.json(); })
    .then(function(activities) {
        var container = document.getElementById('routeList');
        container.innerHTML = '';
        
        var totalSpent = 0; 
        var htmlStr = '';
        var lastDate = '';
        var daySpent = 0;

        activities.sort(function(a, b) {
            if (a.activity_date !== b.activity_date) return a.activity_date.localeCompare(b.activity_date);
            if (a.sort_order != b.sort_order) return a.sort_order - b.sort_order;
            return a.time.localeCompare(b.time);
        });

        for (var i = 0; i < activities.length; i++) {
            var act = activities[i];
            totalSpent += parseFloat(act.cost);

            if (act.activity_date !== lastDate) {
                if (lastDate !== '') {
                    htmlStr += '<p style="font-weight:bold; margin-bottom:15px; color:#2980b9;">Расход за день: ' + daySpent + ' ₽</p></div>'; 
                }
                var d = new Date(act.activity_date);
                htmlStr += '<div class="day-group"><h4>' + d.toLocaleDateString('ru-RU') + '</h4>';
                lastDate = act.activity_date;
                daySpent = 0; 
            }

            daySpent += parseFloat(act.cost);

            htmlStr += '<div class="activity-card">';
            htmlStr += '<div class="activity-info">';
            htmlStr += '<strong>' + act.time.substring(0,5) + ' — ' + act.title + '</strong>';
            htmlStr += '<span>' + (act.address ? act.address : 'Без адреса') + '</span>';
            htmlStr += '<span>Стоимость: ' + act.cost + ' ₽</span>';
            htmlStr += '</div>';
            htmlStr += '<div class="activity-actions">';
            htmlStr += '<button onclick="editActivity(' + act.id + ')">✏️</button>';
            htmlStr += '<button onclick="moveActivity(' + act.id + ', \'up\')">↑</button>';
            htmlStr += '<button onclick="moveActivity(' + act.id + ', \'down\')">↓</button>';
            htmlStr += '<button onclick="deleteActivity(' + act.id + ')">❌</button>';
            htmlStr += '</div></div>';
        }
        
        if (lastDate !== '') {
            htmlStr += '<p style="font-weight:bold; margin-bottom:15px; color:#2980b9;">Расход за день: ' + daySpent + ' ₽</p></div>';
        }
        
        container.innerHTML = htmlStr;
        
        var budget = parseFloat(window.currentTripData.budget);
        var diff = budget - totalSpent;
        document.getElementById('tripBudget').innerText = budget;
        document.getElementById('tripSpent').innerText = totalSpent;
        
        var statusEl = document.getElementById('budgetStatus');
        if (diff >= 0) {
            statusEl.innerText = 'Остаток бюджета: ' + diff + ' ₽';
            statusEl.className = 'ok';
        } else {
            statusEl.innerText = 'Превышение на ' + Math.abs(diff) + ' ₽!';
            statusEl.className = 'over';
        }
    });
}

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('activityForm').addEventListener('submit', function(e) {
        e.preventDefault();
        if (!window.currentTripData) return;

        var aDate = document.getElementById('aDate').value;
        if (aDate < window.currentTripData.start_date || aDate > window.currentTripData.end_date) {
            alert('Дата должна быть в пределах поездки!');
            return;
        }

        var data = {
            activity_date: aDate,
            time: document.getElementById('aTime').value,
            title: document.getElementById('aTitle').value,
            address: document.getElementById('aAddress').value,
            cost: document.getElementById('aCost').value
        };

        var method = 'POST';
        if (window.editingActivityId) {
            method = 'PUT';
            data.id = window.editingActivityId;
        } else {
            data.trip_id = window.currentTripData.id;
        }

        fetch('../api/activities.php', {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        }).then(function() {
            closeModal('activityModal');
            document.getElementById('activityForm').reset();
            window.editingActivityId = null;
            loadActivities();
        });
    });
});

function editActivity(id) {
    fetch('../api/activities.php?trip_id=' + window.currentTripData.id)
    .then(function(res) { return res.json(); })
    .then(function(activities) {
        for (var i = 0; i < activities.length; i++) {
            if (activities[i].id == id) {
                var act = activities[i];
                window.editingActivityId = act.id;
                document.getElementById('aDate').value = act.activity_date;
                document.getElementById('aTime').value = act.time;
                document.getElementById('aTitle').value = act.title;
                document.getElementById('aAddress').value = act.address;
                document.getElementById('aCost').value = act.cost;
                openModal('activityModal');
                break;
            }
        }
    });
}

function deleteActivity(id) {
    if (!confirm('Удалить?')) return;
    fetch('../api/activities.php?id=' + id, { method: 'DELETE' }).then(function() {
        loadActivities();
    });
}

function moveActivity(id, direction) {
    fetch('../api/activities.php?trip_id=' + window.currentTripData.id)
    .then(function(res) { return res.json(); })
    .then(function(activities) {
        var currentIndex = -1;
        for (var i = 0; i < activities.length; i++) {
            if (activities[i].id == id) currentIndex = i;
        }
        
        if (currentIndex === -1) return;
        var targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
        if (targetIndex < 0 || targetIndex >= activities.length) return; 
        
        var temp = activities[currentIndex];
        activities[currentIndex] = activities[targetIndex];
        activities[targetIndex] = temp;

        var orders = [];
        for (var i = 0; i < activities.length; i++) {
            orders.push({ id: activities[i].id, sort_order: i });
        }

        fetch('../api/activities.php?action=reorder', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orders: orders })
        }).then(function() {
            loadActivities();
        });
    });
}