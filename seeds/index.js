const Campground = require('../models/campground')
const mongoose = require('mongoose')
const cities = require('./cities')
const { places, descriptors } = require('./seedHelpers')
mongoose.connect('mongodb://localhost:27017/yelp-camp')

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', () => {
    console.log('Database Connected!')
})

const sample = (array) => array[Math.floor(Math.random() * array.length)];
const seedDB = async () => {
    await Campground.deleteMany({})
    for (let i = 0; i < 300; i++) {
        const price = Math.floor(Math.random() * 20) + 10;
        const random1000 = Math.floor(Math.random() * 1000);
        const c = new Campground({
            author: '68ab1bf670099b1b15bfa192',
            title: `${sample(descriptors)} ${sample(places)}`,
            location: `${cities[random1000].city}, ${cities[random1000].state}`,
            geometry: {
                type: 'Point',
                coordinates: [cities[random1000].longitude, cities[random1000].latitude]
            },
            images: [
                {
                    url: 'https://res.cloudinary.com/dqp6fpuvm/image/upload/v1756278821/YelpCamp/ymyhyqymsmzwjuajbar3.jpg',
                    filename: 'YelpCamp/ymyhyqymsmzwjuajbar3'
                },
                {
                    url: 'https://res.cloudinary.com/dqp6fpuvm/image/upload/v1756278822/YelpCamp/lv84mfk3q8i8nyw8si1z.jpg',
                    filename: 'YelpCamp/lv84mfk3q8i8nyw8si1z'
                }
            ],

            description: "Aliquid recusandae quod nihil quam magnam temporibus, deserunt, voluptas quis debitis suscipit nostrum, ab expedita veritatis aspernatur dolorem beatae rerum neque aut harum.Obcaecati assumenda, rem tempora tenetur autem atque.",
            price
        })
        await c.save()
    }


}

seedDB().then(() => {
    mongoose.connection.close()
})

