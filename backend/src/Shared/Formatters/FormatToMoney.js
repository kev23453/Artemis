class FormatToMoney {
    static convert(value) {
        return new Intl.NumberFormat('es-DO', {
            style: "currency",
            currency: "DOP",
            minimumFractionDigits: 2
        }).format(value)
    }
}
module.exports = FormatToMoney;