let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let itemsPerPage = 10;
let sortColumn = '';
let sortDirection = 'asc';

async function getAllProducts() {
    try {
        console.log('Loading products from API...');
        const response = await fetch('https://api.escuelajs.co/api/v1/products');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        allProducts = await response.json();
        console.log('Products loaded:', allProducts.length);
        filteredProducts = [...allProducts];
        displayProducts();
        updatePagination();
    } catch (error) {
        console.error('Error loading products:', error);
        // Display error message in the page
        const tableBody = document.getElementById('productTableBody');
        tableBody.innerHTML = '<tr><td colspan="4">Error loading products. Please check console for details.</td></tr>';
    }
}

function displayProducts() {
    try {
        const tableBody = document.getElementById('productTableBody');
        tableBody.innerHTML = '';
        
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const productsToShow = filteredProducts.slice(startIndex, endIndex);
        
        productsToShow.forEach(product => {
            const row = document.createElement('tr');
            let imagesHtml = '';
            if (product.images && Array.isArray(product.images) && product.images.length > 0) {
                product.images.slice(0, 3).forEach((imgSrc, index) => {
                    // Use original image from API
                    imagesHtml += `<img src="${imgSrc}" alt="${product.title}" style="width: 60px; height: 60px; margin: 2px; border-radius: 4px;">`;
                });
            } else {
                imagesHtml = `<img src="data:image/svg+xml,<svg width=\\"60\\" height=\\"60\\" xmlns=\\"http://www.w3.org/2000/svg\\"><rect width=\\"60\\" height=\\"60\\" fill=\\"%23ddd\\"/><text x=\\"30\\" y=\\"35\\" font-size=\\"14\\" fill=\\"%23333\\" text-anchor=\\"middle\\">No</text></svg>" alt="No Image" style="width: 60px; height: 60px; margin: 2px; border-radius: 4px;">`;
            }
            row.innerHTML = `
                <td>${imagesHtml}</td>
                <td>${product.title.replace(/"/g, '&quot;')}</td>
                <td>$${product.price}</td>
                <td class="description-cell" title="${(product.description || '').replace(/"/g, '&quot;')}">${(product.description || '').substring(0, 50).replace(/"/g, '&quot;')}...</td>
            `;
            tableBody.appendChild(row);
        });
    } catch (error) {
        console.error('Error displaying products:', error);
    }
}

function filterProducts() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    filteredProducts = allProducts.filter(product => 
        product.title.toLowerCase().includes(searchTerm)
    );
    currentPage = 1;
    displayProducts();
    updatePagination();
}

function sortTable(column) {
    if (sortColumn === column) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        sortColumn = column;
        sortDirection = 'asc';
    }
    
    filteredProducts.sort((a, b) => {
        let aValue = a[column];
        let bValue = b[column];
        
        if (column === 'price') {
            aValue = parseFloat(aValue);
            bValue = parseFloat(bValue);
        } else {
            aValue = aValue.toLowerCase();
            bValue = bValue.toLowerCase();
        }
        
        if (sortDirection === 'asc') {
            return aValue > bValue ? 1 : -1;
        } else {
            return aValue < bValue ? 1 : -1;
        }
    });
    
    updateSortIcons();
    displayProducts();
}

function updateSortIcons() {
    document.getElementById('titleSortIcon').textContent = sortColumn === 'title' ? (sortDirection === 'asc' ? '↑' : '↓') : '↕';
    document.getElementById('priceSortIcon').textContent = sortColumn === 'price' ? (sortDirection === 'asc' ? '↑' : '↓') : '↕';
}

function changeItemsPerPage() {
    itemsPerPage = parseInt(document.getElementById('itemsPerPage').value);
    currentPage = 1;
    displayProducts();
    updatePagination();
}

function updatePagination() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    document.getElementById('pageInfo').textContent = `Page ${currentPage} of ${totalPages}`;
    document.getElementById('prevBtn').disabled = currentPage === 1;
    document.getElementById('nextBtn').disabled = currentPage === totalPages;
}

function prevPage() {
    if (currentPage > 1) {
        currentPage--;
        displayProducts();
        updatePagination();
    }
}

function nextPage() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        displayProducts();
        updatePagination();
    }
}

// Load products on page load
window.onload = getAllProducts;