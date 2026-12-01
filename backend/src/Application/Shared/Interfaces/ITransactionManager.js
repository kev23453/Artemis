class ITransactionManager {
    /**
     * @param {(transaction: unknown) => Promise<any>} callback
     * @param {{ isolationLevel?: unknown }} [options]
     */
    async run(callback, options = {}) {
        throw new Error("Method run() not implemented");
    }
}

module.exports = ITransactionManager;