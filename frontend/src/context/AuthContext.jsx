// Line in useEffect — change:
const token = sessionStorage.getItem('token'); // changed

// In login function — change:
sessionStorage.setItem('token', token); // changed

// In logout function — change:
sessionStorage.removeItem('token'); // changed
