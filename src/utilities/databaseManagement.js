const getStoredBook = () => {
    const storedBookStringfy = localStorage.getItem('watchList');

    if (storedBookStringfy) {
        const storedBookData = JSON.parse(storedBookStringfy);
        return storedBookData;
    }
    else {
        return [];
    }
}

const addToStoredDatabase = (id) => {
    const storedBookData = getStoredBook();

    if(storedBookData.includes(id)) {
        alert("This book already exists in the watchlist.")
    }
    else {
        storedBookData.push(id);
        const setBookData = JSON.stringify(storedBookData);
        localStorage.setItem('watchList', setBookData);
    }
}

const getBorrowedBooks = () => {
    const storedBorrowedStringify = localStorage.getItem('borrowedBooks');

    if (storedBorrowedStringify) {
        const storedBorrowedData = JSON.parse(storedBorrowedStringify);
        return storedBorrowedData;
    }
    else {
        return [];
    }
}

const addToBorrowedDatabase = (id) => {
    const storedBorrowedData = getBorrowedBooks();

    if(storedBorrowedData.includes(id)) {
        alert("This book is already borrowed.")
    }
    else {
        storedBorrowedData.push(id);
        const setBorrowedData = JSON.stringify(storedBorrowedData);
        localStorage.setItem('borrowedBooks', setBorrowedData);
        alert("Book borrowed successfully!");
    }
}

const removeFromStoredDatabase = (id) => {
    const storedBookData = getStoredBook();
    const updatedData = storedBookData.filter(bookId => bookId !== id);
    const setBookData = JSON.stringify(updatedData);
    localStorage.setItem('watchList', setBookData);
}

const removeFromBorrowedDatabase = (id) => {
    const storedBorrowedData = getBorrowedBooks();
    const updatedData = storedBorrowedData.filter(bookId => bookId !== id);
    const setBorrowedData = JSON.stringify(updatedData);
    localStorage.setItem('borrowedBooks', setBorrowedData);
}

export { addToStoredDatabase, getStoredBook, addToBorrowedDatabase, getBorrowedBooks, removeFromStoredDatabase, removeFromBorrowedDatabase };