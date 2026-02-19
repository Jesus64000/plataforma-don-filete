import { useState } from 'react';

export const usePagination = (data, itemsPerPage = 12) => {
    const [currentPage, setCurrentPage] = useState(1);

    const maxPage = Math.ceil(data.length / itemsPerPage);

    const currentData = () => {
        // Asegurar que no nos pasamos del rango si los datos cambian dinámicamente
        // Si maxPage cambió (ej. de 0 a 5), currentPage de 1 sigue siendo válido.
        // Si data cambió, usaremos la nueva data gracias al closure.
        const safePage = Math.min(Math.max(1, currentPage), Math.max(1, maxPage));
        const begin = (safePage - 1) * itemsPerPage;
        const end = begin + itemsPerPage;
        return data.slice(begin, end);
    };

    const next = () => {
        setCurrentPage((currentPage) => Math.min(currentPage + 1, maxPage));
    };

    const prev = () => {
        setCurrentPage((currentPage) => Math.max(currentPage - 1, 1));
    };

    const jump = (page) => {
        const pageNumber = Math.max(1, page);
        setCurrentPage((currentPage) => Math.min(pageNumber, maxPage));
    };

    return { next, prev, jump, currentData, currentPage, maxPage };
};
