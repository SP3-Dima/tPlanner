window.currentTripData = null;
window.editingTripId = null;

function loadTrips() {
    var search = document.getElementById('searchInput').value;
    var filter = document.getElementById('filterSelect').value;
    
    fetch('../api/trips.php?search=' + search + '&filter=' + filter)
    .then(function(res) { return res.json(); })
    .then(function(trips) {
        var list = document.getElementById('tripList');
        list.innerHTML = '';
        
        for (var i = 0; i < trips.length; i++) {
            var li = document.createElement('li');
            li.innerText = trips[i].title + ' (' + trips[i].destination + ')';
            li.onclick = (function(id) {
                return function() { selectTrip(id); };
            })(trips[i].id);
            
            if (window.currentTripData && window.currentTripData.id == trips[i].id) {
                li.className = 'active';
            }
            list.appendChild(li);
        }
    })
    .catch(function(err) {
        console.error(err);
    });
}

function selectTrip(id) {
    fetch('../api/trips.php?id=' + id)
    .then(function(res) { return res.json(); })
    .then(function(trip) {
        window.currentTripData = trip;
        
        document.getElementById('mainContent').style.display = 'block';
        document.getElementById('tripTitle').innerText = trip.title + ' — ' + trip.destination;
        
        document.getElementById('aDate').min = trip.start_date;
        document.getElementById('aDate').max = trip.end_date;
        document.getElementById('aDate').value = trip.start_date;

        loadTrips(); 
        
        if (typeof loadActivities === 'function') loadActivities();
        if (typeof loadPacking === 'function') loadPacking();
    });
}

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('searchInput').addEventListener('input', loadTrips);
    document.getElementById('filterSelect').addEventListener('change', loadTrips);
    
    document.getElementById('tStart').addEventListener('change', function() {
        document.getElementById('tEnd').min = this.value;
    });

    document.getElementById('tripForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        var tStart = document.getElementById('tStart').value;
        var tEnd = document.getElementById('tEnd').value;
        if (tEnd < tStart) {
            alert('Дата окончания не может быть раньше начала!');
            return;
        }

        var data = {
            title: document.getElementById('tTitle').value,
            destination: document.getElementById('tDestination').value,
            start_date: tStart,
            end_date: tEnd,
            budget: document.getElementById('tBudget').value
        };

        var method = 'POST';
        if (window.editingTripId) {
            method = 'PUT';
            data.id = window.editingTripId;
        }

        fetch('../api/trips.php', {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(function(res) { return res.json(); })
        .then(function(res) {
            if (res.error) {
                alert('Ошибка: ' + res.error);
            } else {
                closeModal('tripModal');
                document.getElementById('tripForm').reset();
                window.editingTripId = null;
                loadTrips();
                if (window.currentTripData) selectTrip(window.currentTripData.id);
            }
        });
    });

    document.getElementById('btnEditTrip').addEventListener('click', function() {
        if (!window.currentTripData) return;
        window.editingTripId = window.currentTripData.id;
        
        document.getElementById('tTitle').value = window.currentTripData.title;
        document.getElementById('tDestination').value = window.currentTripData.destination;
        document.getElementById('tStart').value = window.currentTripData.start_date;
        document.getElementById('tEnd').value = window.currentTripData.end_date;
        document.getElementById('tBudget').value = window.currentTripData.budget;
        
        openModal('tripModal');
    });

    document.getElementById('btnDeleteTrip').addEventListener('click', function() {
        if (!confirm('Удалить поездку и все её данные?')) return;
        
        fetch('../api/trips.php?id=' + window.currentTripData.id, { method: 'DELETE' })
        .then(function() {
            window.currentTripData = null;
            document.getElementById('mainContent').style.display = 'none';
            loadTrips();
        });
    });

    loadTrips(); 
});