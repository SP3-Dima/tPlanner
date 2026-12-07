function loadPacking() {
    if (!window.currentTripData) return;

    fetch('../api/packing.php?trip_id=' + window.currentTripData.id)
    .then(function(res) { return res.json(); })
    .then(function(items) {
        var list = document.getElementById('packingList');
        list.innerHTML = '';
        var packedCount = 0;

        for (var i = 0; i < items.length; i++) {
            var item = items[i];
            if (item.is_packed == 1) packedCount++;

            var li = document.createElement('li');
            if (item.is_packed == 1) li.className = 'packed';

            var checked = item.is_packed == 1 ? 'checked' : '';
            li.innerHTML = '<label>' +
                '<input type="checkbox" ' + checked + ' onchange="togglePacking(' + item.id + ', this.checked)"> ' +
                item.item_name +
                '</label>' +
                '<button onclick="deletePacking(' + item.id + ')" style="background:none; border:none; cursor:pointer;">❌</button>';
            
            list.appendChild(li);
        }

        document.getElementById('packingCounter').innerText = '(Собрано: ' + packedCount + ' из ' + items.length + ')';
    });
}

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('btnAddPacking').addEventListener('click', function() {
        var input = document.getElementById('packingItemInput');
        var item_name = input.value.trim();
        if (!item_name || !window.currentTripData) return;

        fetch('../api/packing.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ trip_id: window.currentTripData.id, item_name: item_name })
        }).then(function() {
            input.value = '';
            loadPacking();
        });
    });
});

function togglePacking(id, isPacked) {
    fetch('../api/packing.php', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: id, is_packed: isPacked ? 1 : 0 })
    }).then(function() {
        loadPacking();
    });
}

function deletePacking(id) {
    fetch('../api/packing.php?id=' + id, { method: 'DELETE' }).then(function() {
        loadPacking();
    });
}