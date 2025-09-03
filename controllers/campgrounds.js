const Campground = require('../models/campground')
const { cloudinary } = require('../cloudinary')
const maptilerClient = require("@maptiler/client");
maptilerClient.config.apiKey = process.env.MAPTILER_API_KEY;

module.exports.index = async (req, res) => {
    const campgrounds = await Campground.find({})
    res.render('campgrounds/index', { campgrounds })
}

module.exports.renderNewForm = (req, res) => {
    res.render('campgrounds/new')
}

module.exports.createCampground = async (req, res, next) => {

    const geoData = await maptilerClient.geocoding.forward(req.body.campground.location, { limit: 1 });

    const c = new Campground(req.body.campground);

    c.geometry = geoData.features[0].geometry;

    c.images = req.files.map(f => ({ url: f.path, filename: f.filename }))
    c.author = req.user._id;
    await c.save()
    console.log(c)
    req.flash('success', "Successfully made a new Campground!!")
    res.redirect(`/campgrounds/${c._id}`)
}

module.exports.showCampground = async (req, res) => {

    const { id } = req.params
    const c = await Campground.findById(id).populate(
        {
            path: 'reviews',
            populate: {
                path: 'author'
            }
        })
        .populate('author');
    console.log(c);
    if (!c) {
        req.flash('error', "Cannot find that campground!")
        return res.redirect('/campgrounds')
    }
    res.render('campgrounds/show', { c })
}

module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params
    const c = await Campground.findById(id)
    if (!c) {
        req.flash('error', "Cannot find that campground!")
        return res.redirect('/campgrounds')
    }
    res.render('campgrounds/edit', { c })
}

module.exports.updateCampground = async (req, res) => {

    const { id } = req.params
    console.log(req.body)
    const c = await Campground.findByIdAndUpdate(id, { ...req.body.campground })
    const geoData = await maptilerClient.geocoding.forward(req.body.campground.location, { limit: 1 });
    c.geometry = geoData.features[0].geometry;
    const imgs = req.files.map(f => ({ url: f.path, filename: f.filename }))
    c.images.push(...imgs)
    await c.save()
    if (req.body.deleteImages) {
        for (let filename of req.body.deleteImages) {
            await cloudinary.uploader.destroy(filename);
        }
        await c.updateOne({ $pull: { images: { filename: { $in: req.body.deleteImages } } } })
    }


    req.flash('success', "Successfully updated Campground!!")
    res.redirect(`/campgrounds/${c._id}`)
}

module.exports.deleteCampground = async (req, res) => {
    const { id } = req.params
    await Campground.findByIdAndDelete(id)
    req.flash('success', "Successfully deleted Campground!")
    res.redirect('/campgrounds')

}