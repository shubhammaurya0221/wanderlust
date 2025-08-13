const User = require('../models/user')

// for render signup form
module.exports.renderSignupForm =(req, res) => {
  res.render("users/signup.ejs");
}

// for sign-up route
module.exports.signup = async (req, res) => {
    try {
      let { username, email, password } = req.body;
      const newUser = new User({ email, username });
      const registeredUser = await User.register(newUser, password);
      console.log(registeredUser);
      req.login(registeredUser, (err) => {
        if (err) {
          return next(err);
        }
        req.flash("success", "welcome to wonderlust");
        res.redirect("/listings");
      });
    } catch (e) {
      req.flash("error", e.message);
      res.redirect("/signup");
    }
  }

// for log-in route
module.exports.renderLoginForm = (req, res) => {
  res.render("users/login.ejs");
}

// for log-in form
module.exports.login = async (req, res) => {
    req.flash("success", "Welcome Back to WanderLust");
    let redirectUrl = res.locals.redirectUrl || "/listings"; // it handles if user direclty login
    res.redirect(redirectUrl);
  }


// for log-out route
module.exports.logout = (req, res, next) => {
   req.logout((err) => {
    if (err) {
      next(err);
    }
    req.flash("success", "You are successfully Log Out");
    res.redirect("/listings");
  });
}